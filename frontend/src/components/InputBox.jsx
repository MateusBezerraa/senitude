import React, {useState} from "react";

export default function InputBox({onSend, sending}){
  const [text, setText] = useState("");

  const submit = async () => {
    const t = text.trim();
    if (!t) return;
    setText("");
    await onSend(t);
  };

  return (
    <div className="input-area">
      <div className="input">
        <textarea
          placeholder="Escreva sua pergunta aqui..."
          value={text}
          onChange={(e)=>setText(e.target.value)}
          onKeyDown={(e)=>{ if (e.key === "Enter" && !e.shiftKey){ e.preventDefault(); submit(); } }}
        />
      </div>
      <div>
        <button className="btn-send" onClick={submit} disabled={sending}>{sending ? "Enviando..." : "Enviar"}</button>
      </div>
    </div>
  );
}
