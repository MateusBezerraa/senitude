import React, { useEffect, useState } from "react";
import { loadHistory } from "../api";
import Header from "./Header";
import { Link } from "react-router-dom";
// Novos imports para o gráfico
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function Dashboard() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ total: 0, mediaConfianca: 0 });
  const [chartData, setChartData] = useState([]);

  // Cores extraídas do seu index.css
  const COLORS = ["#3b448c", "#ff66b3", "#ff7f00", "#7200ff", "#00eaff", "#4bb05f"];

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await loadHistory();
        
        if (Array.isArray(data)) {
            setLogs(data.reverse()); 
            
            // 1. Calcular Estatísticas Gerais
            if (data.length > 0) {
              const somaConfianca = data.reduce((acc, curr) => acc + (curr.confianca || 0), 0);
              setStats({
                total: data.length,
                mediaConfianca: Math.round(somaConfianca / data.length)
              });

              // 2. Agrupar dados para o Gráfico (Contagem por Intenção)
              const agrupamento = {};
              data.forEach(item => {
                // Se a intenção for nula ou vazia, chamamos de "Outros"
                const chave = item.intencao || "desconhecido";
                agrupamento[chave] = (agrupamento[chave] || 0) + 1;
              });

              // Transformar em formato que o Recharts entende: [{name: "X", value: 10}]
              const dadosFormatados = Object.keys(agrupamento).map(key => ({
                name: key,
                value: agrupamento[key]
              }));

              setChartData(dadosFormatados);
            }
        }
      } catch (error) {
        console.error("Erro ao carregar histórico", error);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="app">
      <Header />
      
      <div className="container" style={{ alignItems: "flex-start", overflowY: "auto" }}>
        <div className="dashboard-content">
          
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h2>Dashboard de Atendimentos</h2>
            <Link to="/" className="btn-send" style={{ textDecoration: "none", fontSize: "0.9rem" }}>
              Voltar para o Chat
            </Link>
          </div>

          {/* Grid Superior: Cards + Gráfico */}
          <div className="dashboard-grid">
            
            {/* Coluna da Esquerda: Cards de Texto */}
            <div className="stats-column">
              <div className="stat-card">
                <h3>Total de Mensagens</h3>
                <div className="number">{stats.total}</div>
              </div>
              <div className="stat-card">
                <h3>Confiança Média</h3>
                <div className="number">{stats.mediaConfianca}%</div>
              </div>
              
              {/* Card explicativo simples */}
              <div className="stat-card" style={{marginTop: 20, background: "#f0f2ff", borderColor: "#dbe0ff"}}>
                <h3 style={{color: "#3b448c"}}>Assunto Principal</h3>
                <div style={{fontSize: "1.2rem", fontWeight: 600, color: "#3b448c"}}>
                  {chartData.length > 0 
                    ? chartData.reduce((a, b) => a.value > b.value ? a : b).name 
                    : "-"}
                </div>
              </div>
            </div>

            {/* Coluna da Direita: Gráfico */}
            <div className="chart-card">
              <h3>Distribuição de Assuntos</h3>
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      fill="#8884d8"
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={36}/>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <h3 style={{marginTop: 40, marginBottom: 15}}>Histórico Detalhado</h3>
          
          <div className="table-container">
            <table className="log-table">
              <thead>
                <tr>
                  <th>Data/Hora</th>
                  <th>Usuário (Pergunta)</th>
                  <th>Bot (Resposta)</th>
                  <th>Intenção</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, index) => (
                  <tr key={index}>
                    <td style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
                      {log.data}
                    </td>
                    <td>{log.pergunta_usuario}</td>
                    <td>
                        <div style={{maxWidth: "300px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis"}}>
                            {log.resposta_bot}
                        </div>
                    </td>
                    <td>
                      <span className={`badge ${log.intencao === "nao_entendeu" ? "warn" : "success"}`}>
                        {log.intencao}
                      </span>
                    </td>
                    <td>
                      <strong style={{ color: log.confianca < 70 ? "red" : "green" }}>
                        {log.confianca}%
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      </div>
    </div>
  );
}