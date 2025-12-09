import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Header from "./components/Header";
import ChatWindow from "./components/ChatWindow";
import Dashboard from "./components/Dashboard"; // Importe o novo componente
import bgLine from "./assets/Ativo 18.svg";

// Componente Wrapper para o layout padrão (Chat)
function ChatLayout() {
  return (
    <div className="app">
      <Header />
      <img src={bgLine} className="bg-line" alt="" />
      <div className="container">
        <ChatWindow />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rota principal: Chat */}
        <Route path="/" element={<ChatLayout />} />
        
        {/* Rota do Dashboard */}
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}