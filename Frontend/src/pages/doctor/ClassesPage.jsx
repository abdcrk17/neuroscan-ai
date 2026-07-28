import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FileText, CheckCircle2, Clock, FolderOpen, Activity, AlertTriangle, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { fetchAnalyses } from "../../Redux/Analyses/actions";
import Sidebar from "../../layouts/Sidebar";
import Header from "../../layouts/Header";
import "../../styles/dashboard.css";

const classLabels = {
  glioma: "Gliome",
  meningioma: "Méningiome",
  abscess: "Abcès cérébral",
  cyst: "Kyste cérébral",
  ependymoma: "Épendymome",
  neurocytoma: "Neurocytome",
  no_tumor: "Aucune tumeur",
  oligodendroglioma: "Oligodendrogliome",
  pituitary: "Tumeur hypophysaire",
  schwannoma: "Schwannome",
  notumor: "Aucune tumeur",
};

const classIcons = {
  abscess: AlertTriangle,
  cyst: Activity,
  ependymoma: AlertTriangle,
  glioma: AlertTriangle,
  meningioma: Activity,
  neurocytoma: Activity,
  no_tumor: ShieldCheck,
  oligodendroglioma: AlertTriangle,
  pituitary: Activity,
  schwannoma: Activity,
  notumor: ShieldCheck,
};

const classColors = {
  abscess: "var(--color-danger)",
  cyst: "var(--color-warning)",
  ependymoma: "var(--color-danger)",
  glioma: "var(--color-danger)",
  meningioma: "var(--color-warning)",
  neurocytoma: "var(--color-primary)",
  no_tumor: "var(--color-success)",
  oligodendroglioma: "var(--color-danger)",
  pituitary: "var(--color-primary)",
  schwannoma: "var(--color-warning)",
  notumor: "var(--color-success)",
};

const classBackgrounds = {
  abscess: "var(--color-danger-light)",
  cyst: "var(--color-warning-light)",
  ependymoma: "var(--color-danger-light)",
  glioma: "var(--color-danger-light)",
  meningioma: "var(--color-warning-light)",
  neurocytoma: "var(--color-primary-light)",
  no_tumor: "var(--color-success-light)",
  oligodendroglioma: "var(--color-danger-light)",
  pituitary: "var(--color-primary-light)",
  schwannoma: "var(--color-warning-light)",
  notumor: "var(--color-success-light)",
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

const ClassesPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading } = useSelector((state) => state.analyses);
  const [activeClass, setActiveClass] = useState("glioma");

  useEffect(() => {
    dispatch(fetchAnalyses());
  }, [dispatch]);

  const stats = useMemo(() => {
    const s = {
      abscess: { count: 0, confSum: 0 },
      cyst: { count: 0, confSum: 0 },
      ependymoma: { count: 0, confSum: 0 },
      glioma: { count: 0, confSum: 0 },
      meningioma: { count: 0, confSum: 0 },
      neurocytoma: { count: 0, confSum: 0 },
      no_tumor: { count: 0, confSum: 0 },
      oligodendroglioma: { count: 0, confSum: 0 },
      pituitary: { count: 0, confSum: 0 },
      schwannoma: { count: 0, confSum: 0 },
      notumor: { count: 0, confSum: 0 },
    };
    items.forEach(item => {
      if (s[item.className]) {
        s[item.className].count += 1;
        s[item.className].confSum += Number(item.confidence);
      }
    });
    return s;
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter(item => item.className === activeClass).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [items, activeClass]);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <Header />
        <motion.div 
          className="page-container" 
          style={{ padding: "2rem", width: "100%", maxWidth: "1600px" }}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
            <div>
              <p style={{ color: "var(--color-text-muted)", fontWeight: 500 }}>Exploration Clinique</p>
              <h1 style={{ fontSize: "1.75rem", margin: 0, color: "var(--color-secondary)", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <FolderOpen size={28} color="var(--color-primary)" /> Registre des Pathologies
              </h1>
            </div>
          </motion.div>
          
          <div style={{ display: "flex", gap: "2rem", alignItems: "flex-start", flexWrap: "nowrap", width: "100%" }}>
            <motion.div variants={itemVariants} style={{ flex: "0 0 320px", display: "flex", flexDirection: "column", gap: "1rem" }}>
              {Object.keys(classLabels).map((c) => {
                const Icon = classIcons[c];
                const count = stats[c].count;
                const avgConf = count ? (stats[c].confSum / count).toFixed(1) : 0;
                const isActive = activeClass === c;
                
                return (
                  <motion.div 
                    key={c}
                    whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setActiveClass(c)}
                    className="saas-card kpi-card" 
                    style={{ 
                      cursor: "pointer", 
                      border: isActive ? `2px solid ${classColors[c]}` : "1px solid var(--color-border)",
                      background: isActive ? "white" : "var(--color-background)",
                      transition: "all 0.2s",
                      margin: 0
                    }}
                  >
                    <div className="kpi-info">
                      <span className="kpi-title" style={{ fontSize: "1rem", color: "var(--color-secondary)" }}>{classLabels[c]}</span>
                      <span className="kpi-value" style={{ color: classColors[c] }}>{count} cas</span>
                      <small style={{ color: "var(--color-text-muted)", marginTop: "0.25rem", display: "block" }}>
                        Confiance moy. : {avgConf}%
                      </small>
                    </div>
                    <div style={{ background: classBackgrounds[c], padding: "0.75rem", borderRadius: "50%", display: "flex" }}>
                      <Icon color={classColors[c]} size={24} />
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
            
            <motion.div variants={itemVariants} className="card" style={{ flex: 1, minWidth: "600px", overflowX: "auto", padding: 0 }}>
              <div className="saas-card-header" style={{ padding: "1.5rem", borderBottom: "1px solid var(--color-border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3 style={{ margin: 0 }}>Registre : {classLabels[activeClass]}</h3>
                <span style={{ background: classBackgrounds[activeClass], color: classColors[activeClass], padding: "0.35rem 0.85rem", borderRadius: "2rem", fontSize: "0.85rem", fontWeight: 600 }}>
                  {filteredItems.length} dossier(s)
                </span>
              </div>
              <table className="data-table" style={{ width: "100%" }}>
                <thead><tr><th style={{ padding: "1rem" }}>Patient / ID</th><th style={{ padding: "1rem" }}>Date</th><th style={{ padding: "1rem" }}>Confiance</th><th style={{ padding: "1rem" }}>Statut</th><th style={{ padding: "1rem" }}>Action</th></tr></thead>
                <tbody>
                  <AnimatePresence mode="wait">
                    {filteredItems.map((item) => (
                      <motion.tr 
                        key={item._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                      >
                        <td style={{ fontWeight: 500, color: "var(--color-secondary)", padding: "1rem" }}>{item.patientName || item.patientId}</td>
                        <td style={{ padding: "1rem" }}>{new Date(item.createdAt).toLocaleDateString("fr-FR", { day: '2-digit', month: 'long', year: 'numeric' })}</td>
                        <td style={{ padding: "1rem" }}><strong>{Number(item.confidence).toFixed(2)}%</strong></td>
                        <td style={{ padding: "1rem" }}>
                          {item.status === "validated" ? (
                            <span className="status-badge validated" style={{ background: "rgba(34, 197, 94, 0.1)", color: "#16a34a", border: "1px solid rgba(34, 197, 94, 0.2)", padding: "0.35rem 0.85rem", whiteSpace: "nowrap" }}><CheckCircle2 size={16} /> Validé</span>
                          ) : (
                            <span className="status-badge pending" style={{ background: "rgba(234, 179, 8, 0.1)", color: "#ca8a04", border: "1px solid rgba(234, 179, 8, 0.2)", padding: "0.35rem 0.85rem", whiteSpace: "nowrap" }}><Clock size={16} /> À valider</span>
                          )}
                        </td>
                        <td style={{ padding: "1rem" }}>
                          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-secondary" onClick={() => navigate(`/results/${item._id}`)}>
                            <FileText size={15} /> Consulter
                          </motion.button>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
              {!loading && filteredItems.length === 0 && <div style={{ padding: "4rem", textAlign: "center", color: "var(--color-text-muted)" }}>Aucun cas de {classLabels[activeClass]} enregistré.</div>}
              {loading && <div style={{ padding: "4rem", textAlign: "center", color: "var(--color-text-muted)" }}>Chargement des dossiers...</div>}
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default ClassesPage;
