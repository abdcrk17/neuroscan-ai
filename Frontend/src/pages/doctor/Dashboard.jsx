import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Brain, CheckCircle2, PlusCircle } from "lucide-react";
import { fetchAnalyses } from "../../Redux/Analyses/actions";
import Sidebar from "../../layouts/Sidebar";
import Header from "../../layouts/Header";
import "../../styles/dashboard.css";

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const { items, loading } = useSelector((state) => state.analyses);

  useEffect(() => {
    dispatch(fetchAnalyses());
  }, [dispatch]);

  const anomalies = items.filter((item) => item.className !== "notumor").length;
  const validated = items.filter((item) => item.status === "validated").length;
  const average = items.length
    ? items.reduce((sum, item) => sum + Number(item.confidence), 0) / items.length
    : 0;

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-main">
        <Header />
        <div className="page-container" style={{ maxWidth: 1400, margin: "0 auto", padding: "2rem 2.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
            <div>
              <p style={{ color: "var(--color-text-muted)" }}>{new Date().toLocaleDateString("fr-FR")}</p>
              <h1>Bonjour, Dr. {user?.nom || ""}</h1>
            </div>
            <button className="btn-primary" onClick={() => navigate("/upload")}><PlusCircle size={16} /> Nouvelle analyse</button>
          </div>
          <div className="kpi-grid">
            <div className="saas-card kpi-card"><div className="kpi-info"><span className="kpi-title">Analyses</span><span className="kpi-value">{items.length}</span></div><Brain /></div>
            <div className="saas-card kpi-card"><div className="kpi-info"><span className="kpi-title">Anomalies détectées</span><span className="kpi-value">{anomalies}</span></div><AlertTriangle /></div>
            <div className="saas-card kpi-card"><div className="kpi-info"><span className="kpi-title">Confiance moyenne</span><span className="kpi-value">{average.toFixed(1)}%</span></div><CheckCircle2 /></div>
          </div>
          <div className="saas-card" style={{ marginTop: "1.5rem", padding: 0, overflow: "hidden" }}>
            <div className="saas-card-header" style={{ padding: "1.5rem" }}><h3>Analyses récentes</h3><span>{validated} validée(s)</span></div>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead><tr><th>Patient</th><th>Date</th><th>Classe</th><th>Confiance</th><th>Statut</th><th>Action</th></tr></thead>
                <tbody>
                  {items.slice(0, 10).map((item) => (
                    <tr key={item._id}>
                      <td>{item.patientName || item.patientId}</td>
                      <td>{new Date(item.createdAt).toLocaleString("fr-FR")}</td>
                      <td>{item.className}</td>
                      <td>{Number(item.confidence).toFixed(2)}%</td>
                      <td>{item.status === "validated" ? "Validé" : "À valider"}</td>
                      <td><button className="btn-secondary" onClick={() => navigate(`/results/${item._id}`)}>Ouvrir</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!loading && items.length === 0 && <div style={{ padding: "3rem", textAlign: "center" }}>Aucune analyse. Lancez la première inférence.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
