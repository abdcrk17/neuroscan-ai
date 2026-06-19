import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Activity, FileText, User } from "lucide-react";
import { fetchAnalyses } from "../../Redux/Analyses/actions";
import ClientSidebar from "../../layouts/ClientSidebar";
import Header from "../../layouts/Header";
import "../../styles/dashboard.css";
import "../../styles/client-dashboard.css";

const ClientDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const { items, loading, error } = useSelector((state) => state.analyses);

  useEffect(() => {
    dispatch(fetchAnalyses());
  }, [dispatch]);

  return (
    <div className="dashboard-layout">
      <ClientSidebar />
      <div className="dashboard-main">
        <Header />
        <div className="page-container" style={{ maxWidth: 1200, margin: "0 auto", padding: "2rem 2.5rem" }}>
          <div style={{ marginBottom: "2rem" }}>
            <p style={{ color: "var(--color-text-muted)" }}>{new Date().toLocaleDateString("fr-FR")}</p>
            <h1>Bonjour, {user?.prenom || "Patient"}</h1>
          </div>
          <div className="kpi-grid">
            <div className="saas-card kpi-card"><div className="kpi-info"><span className="kpi-title">Mes examens</span><span className="kpi-value">{items.length}</span></div><Activity /></div>
            <div className="saas-card kpi-card"><div className="kpi-info"><span className="kpi-title">Rapports validés</span><span className="kpi-value">{items.filter((item) => item.status === "validated").length}</span></div><FileText /></div>
            <div className="saas-card kpi-card"><div className="kpi-info"><span className="kpi-title">Identifiant patient</span><span className="kpi-value" style={{ fontSize: "1rem" }}>{user?.cin || user?.email}</span></div><User /></div>
          </div>
          {error && <div className="login-error" style={{ marginTop: "1rem" }}>{error}</div>}
          <div className="saas-card" style={{ marginTop: "1.5rem", padding: 0, overflow: "hidden" }}>
            <div className="saas-card-header" style={{ padding: "1.5rem" }}><h3>Mes résultats</h3></div>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead><tr><th>Référence</th><th>Médecin</th><th>Date</th><th>Statut</th><th>Action</th></tr></thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item._id}>
                      <td>{item._id}</td>
                      <td>Dr. {item.doctorName}</td>
                      <td>{new Date(item.createdAt).toLocaleString("fr-FR")}</td>
                      <td>{item.status === "validated" ? "Rapport validé" : "En attente de validation"}</td>
                      <td><button className="btn-secondary" onClick={() => navigate(`/results/${item._id}`)}>Consulter</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!loading && items.length === 0 && <div style={{ padding: "3rem", textAlign: "center" }}>Aucun examen associé à votre CIN ou email.</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
