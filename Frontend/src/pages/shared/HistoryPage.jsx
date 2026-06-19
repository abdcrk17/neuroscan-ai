import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FileText, Search, Trash2 } from "lucide-react";
import { deleteAnalysis, fetchAnalyses } from "../../Redux/Analyses/actions";
import Sidebar from "../../layouts/Sidebar";
import ClientSidebar from "../../layouts/ClientSidebar";
import Header from "../../layouts/Header";
import "../../styles/dashboard.css";

const classLabels = {
  glioma: "Gliome",
  meningioma: "Méningiome",
  notumor: "Aucune tumeur",
  pituitary: "Hypophyse",
};

const HistoryPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const role = localStorage.getItem("userRole");
  const { items, loading, error } = useSelector((state) => state.analyses);
  const [search, setSearch] = useState("");

  useEffect(() => {
    dispatch(fetchAnalyses());
  }, [dispatch]);

  const filtered = useMemo(
    () =>
      items.filter((item) =>
        `${item.patientName || ""} ${item.patientId} ${item.className} ${item._id}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [items, search],
  );

  return (
    <div className="dashboard-layout">
      {role === "medecin" ? <Sidebar /> : <ClientSidebar />}
      <main className="dashboard-main">
        <Header />
        <div className="page-container" style={{ padding: "2rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "2rem" }}>
            <div>
              <h1>{role === "medecin" ? "Historique des Analyses" : "Mes examens"}</h1>
              <p>Résultats enregistrés par le backend Neuroscan AI.</p>
            </div>
            {role === "medecin" && <button className="btn-primary" onClick={() => navigate("/upload")}>Nouvelle analyse</button>}
          </div>
          <div className="card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
            <div className="input-with-icon">
              <Search size={18} className="input-icon" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par patient, classe ou ID..." style={{ width: "100%", padding: "0.75rem 2.5rem" }} />
            </div>
          </div>
          {error && <div className="login-error">{error}</div>}
          <div className="card" style={{ overflowX: "auto" }}>
            <table className="data-table">
              <thead><tr><th>Patient</th><th>Date</th><th>Résultat</th><th>Confiance</th><th>Statut</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item._id}>
                    <td>{item.patientName || item.patientId}</td>
                    <td>{new Date(item.createdAt).toLocaleString("fr-FR")}</td>
                    <td>{classLabels[item.className] || item.className}</td>
                    <td>{Number(item.confidence).toFixed(2)}%</td>
                    <td>{item.status === "validated" ? "Validé" : "À valider"}</td>
                    <td style={{ display: "flex", gap: "0.5rem" }}>
                      <button className="btn-secondary" onClick={() => navigate(`/results/${item._id}`)}><FileText size={15} /> Voir</button>
                      {role === "medecin" && <button className="btn-secondary" onClick={() => dispatch(deleteAnalysis(item._id))}><Trash2 size={15} /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!loading && filtered.length === 0 && <div style={{ padding: "3rem", textAlign: "center" }}>Aucune analyse trouvée.</div>}
            {loading && <div style={{ padding: "3rem", textAlign: "center" }}>Chargement...</div>}
          </div>
        </div>
      </main>
    </div>
  );
};

export default HistoryPage;
