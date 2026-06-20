import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FileText, Search, Trash2, CheckCircle2, Clock } from "lucide-react";
import { motion } from "framer-motion";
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

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } },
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
        <motion.div 
          className="page-container" 
          style={{ padding: "2rem", maxWidth: 1400, margin: "0 auto" }}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
            <div>
              <p style={{ color: "var(--color-text-muted)" }}>{new Date().toLocaleDateString("fr-FR")}</p>
              <h1 style={{ fontSize: "1.75rem", margin: 0 }}>{role === "medecin" ? "Historique des Analyses" : "Mes examens"}</h1>
            </div>
            {role === "medecin" && (
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-primary" onClick={() => navigate("/upload")}>
                Nouvelle analyse
              </motion.button>
            )}
          </motion.div>
          
          <motion.div variants={itemVariants} className="card" style={{ padding: "1.5rem", marginBottom: "1.5rem" }}>
            <div className="input-with-icon">
              <Search size={18} className="input-icon" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par patient, classe ou référence ID..." style={{ width: "100%", padding: "0.75rem 2.5rem" }} />
            </div>
          </motion.div>
          
          {error && <div className="login-error">{error}</div>}
          
          <motion.div variants={itemVariants} className="card" style={{ overflowX: "auto", padding: 0 }}>
            <div className="saas-card-header" style={{ padding: "1.5rem" }}>
              <h3>Base de données</h3>
            </div>
            <table className="data-table">
              <thead><tr><th>Patient / ID</th><th>Date</th><th>Résultat IA</th><th>Confiance</th><th>Statut</th><th>Actions</th></tr></thead>
              <motion.tbody variants={containerVariants} initial="hidden" animate="visible">
                {filtered.map((item) => (
                  <motion.tr variants={itemVariants} key={item._id}>
                    <td style={{ fontWeight: 500, color: "var(--color-secondary)" }}>{item.patientName || item.patientId}</td>
                    <td>{new Date(item.createdAt).toLocaleDateString("fr-FR")}</td>
                    <td><span style={{ background: "var(--color-background)", padding: "0.25rem 0.5rem", borderRadius: "0.25rem", border: "1px solid var(--color-border)", fontSize: "0.85rem" }}>{classLabels[item.className] || item.className}</span></td>
                    <td><strong>{Number(item.confidence).toFixed(2)}%</strong></td>
                    <td>
                      {item.status === "validated" ? (
                        <span className="status-badge validated"><CheckCircle2 size={16} /> Validé</span>
                      ) : (
                        <span className="status-badge pending"><Clock size={16} /> À valider</span>
                      )}
                    </td>
                    <td style={{ display: "flex", gap: "0.5rem" }}>
                      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-secondary" onClick={() => navigate(`/results/${item._id}`)}>
                        <FileText size={15} /> Consulter
                      </motion.button>
                      {role === "medecin" && (
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-secondary" style={{ color: "var(--color-danger)" }} onClick={() => dispatch(deleteAnalysis(item._id))}>
                          <Trash2 size={15} />
                        </motion.button>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </motion.tbody>
            </table>
            {!loading && filtered.length === 0 && <div style={{ padding: "4rem", textAlign: "center", color: "var(--color-text-muted)" }}>Aucune analyse trouvée avec ces critères.</div>}
            {loading && <div style={{ padding: "4rem", textAlign: "center", color: "var(--color-text-muted)" }}>Chargement des données...</div>}
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
};

export default HistoryPage;
