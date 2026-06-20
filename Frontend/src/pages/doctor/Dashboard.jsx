import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Brain, CheckCircle2, PlusCircle, Clock, Stethoscope } from "lucide-react";
import { motion } from "framer-motion";
import { fetchAnalyses } from "../../Redux/Analyses/actions";
import Sidebar from "../../layouts/Sidebar";
import Header from "../../layouts/Header";
import "../../styles/dashboard.css";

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
        <motion.div 
          className="page-container" 
          style={{ maxWidth: 1400, margin: "0 auto", padding: "2rem 2.5rem" }}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", background: "white", padding: "2rem", borderRadius: "var(--radius-lg)", boxShadow: "var(--shadow-sm)", border: "1px solid var(--color-border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
              <div style={{ width: 64, height: 64, background: "var(--color-primary-light)", color: "var(--color-primary)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Stethoscope size={32} />
              </div>
              <div>
                <p style={{ color: "var(--color-text-muted)", fontWeight: 500 }}>{new Date().toLocaleDateString("fr-FR", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                <h1 style={{ margin: 0, fontSize: "1.75rem", color: "var(--color-secondary)" }}>Bonjour, Dr. {user?.nom || ""}</h1>
              </div>
            </div>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-primary" onClick={() => navigate("/upload")}>
              <PlusCircle size={18} /> Nouvelle analyse
            </motion.button>
          </motion.div>
          
          <motion.div variants={itemVariants} className="kpi-grid">
            <motion.div whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }} className="saas-card kpi-card">
              <div className="kpi-info"><span className="kpi-title">Analyses effectuées</span><span className="kpi-value">{items.length}</span></div><Brain />
            </motion.div>
            <motion.div whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }} className="saas-card kpi-card">
              <div className="kpi-info"><span className="kpi-title">Anomalies détectées</span><span className="kpi-value">{anomalies}</span></div><AlertTriangle color="var(--color-danger)" />
            </motion.div>
            <motion.div whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }} className="saas-card kpi-card">
              <div className="kpi-info"><span className="kpi-title">Confiance moyenne IA</span><span className="kpi-value">{average.toFixed(1)}%</span></div><CheckCircle2 color="var(--color-success)" />
            </motion.div>
          </motion.div>

          <motion.div variants={itemVariants} className="saas-card" style={{ marginTop: "1.5rem", padding: 0, overflow: "hidden" }}>
            <div className="saas-card-header" style={{ padding: "1.5rem" }}>
              <h3>Analyses récentes</h3><span style={{ background: "rgba(34, 197, 94, 0.1)", color: "#16a34a", border: "1px solid rgba(34, 197, 94, 0.2)", padding: "0.35rem 0.85rem", borderRadius: "1rem", fontSize: "0.85rem", fontWeight: 600 }}>{validated} rapport(s) validé(s)</span>
            </div>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead><tr><th>Patient</th><th>Date</th><th>Classe Prédite</th><th>Confiance</th><th>Statut</th><th>Action</th></tr></thead>
                <motion.tbody variants={containerVariants} initial="hidden" animate="visible">
                  {items.slice(0, 10).map((item) => (
                    <motion.tr variants={itemVariants} key={item._id}>
                      <td style={{ fontWeight: 500, color: "var(--color-secondary)" }}>{item.patientName || item.patientId}</td>
                      <td>{new Date(item.createdAt).toLocaleDateString("fr-FR")}</td>
                      <td><span style={{ background: "var(--color-background)", padding: "0.25rem 0.5rem", borderRadius: "0.25rem", border: "1px solid var(--color-border)", fontSize: "0.85rem" }}>{item.className}</span></td>
                      <td><strong>{Number(item.confidence).toFixed(2)}%</strong></td>
                      <td>
                        {item.status === "validated" ? (
                          <span className="status-badge validated"><CheckCircle2 size={16} /> Validé</span>
                        ) : (
                          <span className="status-badge pending"><Clock size={16} /> À valider</span>
                        )}
                      </td>
                      <td>
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-secondary" onClick={() => navigate(`/results/${item._id}`)}>
                          Ouvrir
                        </motion.button>
                      </td>
                    </motion.tr>
                  ))}
                </motion.tbody>
              </table>
              {!loading && items.length === 0 && <div style={{ padding: "4rem", textAlign: "center", color: "var(--color-text-muted)" }}>Aucune analyse. Lancez la première inférence en cliquant sur "Nouvelle analyse".</div>}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
