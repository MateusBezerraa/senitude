# server.py
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse, FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import json
import unicodedata
import os
from datetime import datetime
from fuzzywuzzy import process, fuzz

# --- CONFIGURAÇÃO ---
THRESHOLD_CONFIANCA = 70
ARQUIVO_HISTORICO = "historico.json"
REGRAS_FILE = "regras.json"

app = FastAPI(title="CPM Chat Backend")

# permitir CORS para frontend (ajuste origins em produção)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # em produção, substitua por domínio específico
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Utilidades (copiadas/adaptadas do app.py)
def normalizar_texto(texto):
    if not texto:
        return ""
    texto_normalizado = unicodedata.normalize('NFD', texto)
    return "".join([c for c in texto_normalizado if unicodedata.category(c) != 'Mn']).lower()

def carregar_regras():
    try:
        with open(REGRAS_FILE, 'r', encoding='utf-8') as f:
            dados = json.load(f)
            for regra in dados:
                regra['palavras_chave'] = [normalizar_texto(p) for p in regra.get('palavras_chave',[])]
            return dados
    except Exception:
        return []

base_de_conhecimento = carregar_regras()

def salvar_log(pergunta, resposta, intencao_detectada, pontuacao):
    novo_registro = {
        "data": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "pergunta_usuario": pergunta,
        "resposta_bot": resposta,
        "intencao": intencao_detectada,
        "confianca": pontuacao
    }

    if os.path.exists(ARQUIVO_HISTORICO):
        with open(ARQUIVO_HISTORICO, 'r', encoding='utf-8') as f:
            try:
                historico = json.load(f)
            except:
                historico = []
    else:
        historico = []
    
    historico.append(novo_registro)

    with open(ARQUIVO_HISTORICO, 'w', encoding='utf-8') as f:
        json.dump(historico, f, ensure_ascii=False, indent=4)

def buscar_melhor_resposta(pergunta_usuario):
    pergunta_tratada = normalizar_texto(pergunta_usuario)
    todas_chaves = []
    mapa_chaves = {}

    for regra in base_de_conhecimento:
        for chave in regra.get('palavras_chave', []):
            todas_chaves.append(chave)
            mapa_chaves[chave] = regra

    if not todas_chaves:
        return None, "nao_entendeu", 0

    melhor_match, pontuacao = process.extractOne(pergunta_tratada, todas_chaves, scorer=fuzz.token_set_ratio)

    if pontuacao >= THRESHOLD_CONFIANCA:
        regra = mapa_chaves[melhor_match]
        return regra.get('resposta', ''), regra.get('id', 'desconhecido'), pontuacao

    return None, "nao_entendeu", pontuacao

# Endpoints

@app.post("/api/message")
async def api_message(req: Request):
    body = await req.json()
    message = body.get("message", "")
    if not message:
        return JSONResponse(status_code=400, content={"error":"message required"})
    
    resposta_texto, intencao_id, score = buscar_melhor_resposta(message)

    if resposta_texto:
        msg_final = resposta_texto
    else:
        msg_final = "Desculpe, não entendi. Tente palavras mais simples ou contate a secretaria."

    salvar_log(message, msg_final, intencao_id, score)

    return {"reply": msg_final, "intent": intencao_id, "score": score}

@app.get("/api/history")
async def api_history():
    if not os.path.exists(ARQUIVO_HISTORICO):
        return []
    try:
        with open(ARQUIVO_HISTORICO, 'r', encoding='utf-8') as f:
            return json.load(f)
    except:
        return []

# Serve static frontend (ajuste caminho conforme build)
FRONTEND_PATH = os.path.join(os.getcwd(), "frontend", "dist")  # Vite default: dist
if os.path.isdir(FRONTEND_PATH):
    app.mount("/", StaticFiles(directory=FRONTEND_PATH, html=True), name="frontend")

# Caso queira rodar com uvicorn: uvicorn server:app --reload --port 8000
