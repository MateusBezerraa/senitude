import carinha from "../assets/carinhas2.svg";
import React from "react";

export default function Header(){
  return (
    <header className="header" role="banner">
      <div style={{width:44, height:44, borderRadius:10, background:"white", display:"flex", alignItems:"center", justifyContent:"center"}}>
        {/* logo placeholder - replace with actual logo in public */}
          <div className="logo">
            <img src={carinha} alt="Logo CPM" />
          </div>
      </div>
      <div>
        <div style={{fontWeight:700}}>Assistente CPM</div>
        <div className="small">Ajuda em tempo real — diga "Olá"</div>
      </div>
    </header>
  );
}
