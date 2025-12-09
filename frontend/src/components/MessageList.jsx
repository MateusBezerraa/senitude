import React, {useRef, useEffect} from "react";
import MessageItem from "./MessageItem.jsx";

export default function MessageList({messages}){
  const ref = useRef();
  useEffect(()=>{
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [messages]);

  return (
    <div className="messages" ref={ref} role="log" aria-live="polite">
      {messages.map((m, idx) => (
        <MessageItem key={idx} who={m.who} text={m.text} time={m.time} />
      ))}
    </div>
  );
}
