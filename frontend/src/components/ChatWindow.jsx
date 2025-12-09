import React, {useState, useEffect} from "react";
import MessageList from "./MessageList";
import InputBox from "./InputBox";
import BrandGraphics from "./BrandGraphics";
import { sendMessageToBackend, loadHistory } from "../api";

export default function ChatWindow(){
  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);

  useEffect(()=>{
    // carrega histórico do backend (se houver)
    (async ()=>{
      try{
        const hist = await loadHistory();
        // hist assumed as array of {data, pergunta_usuario, resposta_bot, intencao, confianca}
        if (Array.isArray(hist)) {
          const mapped = hist.map(h => ({
            who: "user",
            text: h.pergunta_usuario,
            time: h.data
          })).concat(
            hist.map(h => ({ who: "bot", text: h.resposta_bot, time: h.data }))
          );
          // simplistic mapping: but we'll prefer empty initial state for clarity
        }
      }catch(e){
        // ignore
      }
    })();
  }, []);

  const onSend = async (text) => {
    // add user message optimistically
    const time = new Date().toLocaleString();
    setMessages(prev => [...prev, {who:"user", text, time}]);
    setSending(true);
    try{
      // TODO: backend: POST /api/message
      const resp = await sendMessageToBackend(text);
      const reply = resp.reply || resp.resposta || "Desculpe, ocorreu um erro.";
      const intent = resp.intent || resp.intencao || "desconhecido";
      const score = resp.score ?? resp.confianca ?? null;

      setMessages(prev => [...prev, {who:"bot", text: reply, time: new Date().toLocaleString()}]);
    }catch(err){
      setMessages(prev => [...prev, {who:"bot", text: "Erro ao conectar com o servidor. Tente novamente.", time: new Date().toLocaleString()}]);
    }finally{
      setSending(false);
    }
  };

  return (
    <div className="chat" role="main">
      <MessageList messages={messages} />
      <BrandGraphics />
      <InputBox onSend={onSend} sending={sending} />
    </div>
  );
}
