import React from "react";

export default function MessageItem({who, text, time}){
  const cls = who === "user" ? "msg user" : "msg bot";
  return (
    <div className={cls}>
      <div style={{whiteSpace:"pre-wrap"}}>{text}</div>
      {time && <div className="small" style={{marginTop:8}}>{time}</div>}
    </div>
  );
}
