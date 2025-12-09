// simples wrapper para chamadas ao backend
const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

export async function sendMessageToBackend(text){
  // TODO: backend - ajusta URL conforme server
  const res = await fetch(`${API_BASE}/api/message`, {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({message: text})
  });
  if (!res.ok) throw new Error("Erro no servidor");
  return res.json(); // {reply, intent, score}
}

export async function loadHistory(){
  const res = await fetch(`${API_BASE}/api/history`);
  if (!res.ok) return [];
  return res.json();
}
