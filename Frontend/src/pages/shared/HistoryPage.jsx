import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FileText, Search, Trash2, CheckCircle2, Clock, Filter } from "lucide-react";
import { motion } from "framer-motion";
import { API, deleteAnalysis, fetchAnalyses } from "../../Redux/Analyses/actions";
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
  const [sortBy, setSortBy] = useState("date-desc");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterClass, setFilterClass] = useState("all");

  useEffect(() => {
    dispatch(fetchAnalyses());
  }, [dispatch]);

  const filteredAndSorted = useMemo(() => {
    let result = items.filter((item) =>
      `${item.patientName || ""} ${item.patientId} ${item.className} ${item._id}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );

    if (filterStatus !== "all") {
      result = result.filter(item => item.status === filterStatus);
    }
    
    if (filterClass !== "all") {
      result = result.filter(item => item.className === filterClass);
    }

    result.sort((a, b) => {
      if (sortBy === "date-desc") return new Date(b.createdAt) - new Date(a.createdAt);
      if (sortBy === "date-asc") return new Date(a.createdAt) - new Date(b.createdAt);
      if (sortBy === "conf-desc") return b.confidence - a.confidence;
      if (sortBy === "conf-asc") return a.confidence - b.confidence;
      return 0;
    });

    return result;
  }, [items, search, filterStatus, filterClass, sortBy]);

  const exportCsv = () => {
    const params = new URLSearchParams();
    if (filteredAndSorted.length > 0) {
      if (search) params.set("search", search);
      if (filterStatus !== "all") params.set("status", filterStatus);
      if (filterClass !== "all") params.set("className", filterClass);
    }
    window.open(`${API}/api/analyses/export.csv?${params.toString()}`, "_blank");
  };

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
              <p style={{ color: "var(--color-text-muted)", fontWeight: 500 }}>{new Date().toLocaleDateString("fr-FR", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <h1 style={{ fontSize: "1.75rem", margin: 0, color: "var(--color-secondary)" }}>{role === "medecin" ? "Historique des Analyses" : "Mes examens"}</h1>
            </div>
            {role === "medecin" && (
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-secondary" onClick={exportCsv}>
                  Export CSV
                </motion.button>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-primary" onClick={() => navigate("/upload")}>
                  Nouvelle analyse
                </motion.button>
              </div>
            )}
          </motion.div>
          
          <motion.div variants={itemVariants} className="card" style={{ padding: "1.5rem", marginBottom: "1.5rem", display: "flex", flexWrap: "wrap", gap: "1rem", alignItems: "center" }}>
            <div className="input-with-icon" style={{ flex: "1 1 300px" }}>
              <Search size={18} className="input-icon" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher par patient, classe ou référence ID..." style={{ width: "100%", padding: "0.75rem 2.5rem", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)" }} />
            </div>
            
            <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
              <Filter size={18} color="var(--color-text-muted)" />
              <select style={{ padding: "0.75rem", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", background: "white", color: "var(--color-text-main)", cursor: "pointer", fontWeight: 500 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                <option value="all">Tous les statuts</option>
                <option value="validated">Validés</option>
                <option value="analysed">À valider</option>
              </select>
              <select style={{ padding: "0.75rem", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", background: "white", color: "var(--color-text-main)", cursor: "pointer", fontWeight: 500 }} value={filterClass} onChange={e => setFilterClass(e.target.value)}>
                <option value="all">Toutes les tumeurs</option>
                <option value="glioma">Gliome</option>
                <option value="meningioma">Méningiome</option>
                <option value="pituitary">Hypophyse</option>
                <option value="notumor">Aucune tumeur</option>
              </select>
              <select style={{ padding: "0.75rem", borderRadius: "var(--radius-md)", border: "1px solid var(--color-border)", background: "white", color: "var(--color-text-main)", cursor: "pointer", fontWeight: 500 }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="date-desc">Plus récents</option>
                <option value="date-asc">Plus anciens</option>
                <option value="conf-desc">Confiance (+)</option>
                <option value="conf-asc">Confiance (-)</option>
              </select>
            </div>
          </motion.div>
          
          {error && <div className="login-error">{error}</div>}
          
          <motion.div variants={itemVariants} className="card" style={{ overflowX: "auto", padding: 0 }}>
            <div className="saas-card-header" style={{ padding: "1.5rem" }}>
              <h3>Base de données ({filteredAndSorted.length})</h3>
            </div>
            <table className="data-table">
              <thead><tr style={{ background: "linear-gradient(90deg, var(--color-primary), var(--color-secondary))", color: "white" }}><th>Patient / ID</th><th>Date</th><th>Résultat IA</th><th>Confiance</th><th>Statut</th><th>Actions</th></tr></thead>
              <motion.tbody variants={containerVariants} initial="hidden" animate="visible">
                {filteredAndSorted.map((item) => (
                  <motion.tr variants={itemVariants} key={item._id}>
                    <td style={{ fontWeight: 500, color: "var(--color-secondary)" }}>{item.patientName || item.patientId}</td>
                    <td>{new Date(item.createdAt).toLocaleDateString("fr-FR", { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                    <td><span style={{ background: "var(--color-background)", padding: "0.35rem 0.65rem", borderRadius: "var(--radius-full)", border: "1px solid var(--color-border)", fontSize: "0.85rem", fontWeight: 600 }}>{classLabels[item.className] || item.className}</span></td>
                    <td><strong>{Number(item.confidence).toFixed(2)}%</strong></td>
                    <td>
                      {item.status === "validated" ? (
                        <span className="status-badge validated" style={{ background: "rgba(34, 197, 94, 0.1)", color: "#16a34a", border: "1px solid rgba(34, 197, 94, 0.2)", padding: "0.35rem 0.85rem" }}><CheckCircle2 size={16} /> Validé</span>
                      ) : (
                        <span className="status-badge pending" style={{ background: "rgba(234, 179, 8, 0.1)", color: "#ca8a04", border: "1px solid rgba(234, 179, 8, 0.2)", padding: "0.35rem 0.85rem" }}><Clock size={16} /> À valider</span>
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
            {!loading && filteredAndSorted.length === 0 && <div style={{ padding: "4rem", textAlign: "center", color: "var(--color-text-muted)" }}>Aucune analyse trouvée avec ces critères.</div>}
            {loading && <div style={{ padding: "4rem", textAlign: "center", color: "var(--color-text-muted)" }}>Chargement des données...</div>}
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
};

export default HistoryPage;
