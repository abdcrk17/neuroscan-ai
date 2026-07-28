import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Activity, AlertTriangle, Brain, CheckCircle2, ChevronLeft, ChevronRight, Clock, Download, PlusCircle, ShieldCheck, Stethoscope, Users } from "lucide-react";
import { motion } from "framer-motion";
import { fetchAnalyses, fetchDashboardStats } from "../../Redux/Analyses/actions";
import { API } from "../../Redux/Analyses/actions";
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

const classLabels = {
  glioma: "Gliome",
  meningioma: "Méningiome",
  notumor: "Aucune tumeur",
  pituitary: "Tumeur hypophysaire",
  abscess: "Abcès cérébral",
  cyst: "Kyste cérébral",
  ependymoma: "Épendymome",
  neurocytoma: "Neurocytome",
  no_tumor: "Aucune tumeur",
  oligodendroglioma: "Oligodendrogliome",
  schwannoma: "Schwannome",
};

const dashboardClasses = [
  "abscess", "cyst", "ependymoma", "glioma", "meningioma",
  "neurocytoma", "no_tumor", "oligodendroglioma", "pituitary", "schwannoma",
];

const tumorCards = [
  { key: "abscess", title: "Abcès cérébral", description: "Infection du cerveau nécessitant une évaluation médicale urgente.", color: "#dc2626" },
  { key: "cyst", title: "Kyste cérébral", description: "Formation liquidienne à interpréter selon sa localisation et son évolution.", color: "#d97706" },
  { key: "ependymoma", title: "Épendymome", description: "Tumeur pouvant être liée aux ventricules et au liquide cérébrospinal.", color: "#9333ea" },
  { key: "glioma", title: "Gliome", description: "Tumeur issue des cellules gliales, à confirmer par une équipe spécialisée.", color: "#dc2626" },
  { key: "meningioma", title: "Méningiome", description: "Tumeur souvent lente, développée à partir des méninges.", color: "#d97706" },
  { key: "neurocytoma", title: "Neurocytome", description: "Tumeur généralement intraventriculaire demandant un avis neurochirurgical.", color: "#2563eb" },
  { key: "no_tumor", title: "Aucune tumeur", description: "Aucune tumeur détectée par l'IA ; l'interprétation clinique reste nécessaire.", color: "#16a34a" },
  { key: "oligodendroglioma", title: "Oligodendrogliome", description: "Tumeur gliale confirmée par l'imagerie et des examens spécialisés.", color: "#dc2626" },
  { key: "pituitary", title: "Tumeur hypophysaire", description: "Peut nécessiter un bilan hormonal et un contrôle de la vision.", color: "#2563eb" },
  { key: "schwannoma", title: "Schwannome", description: "Tumeur généralement bénigne pouvant concerner un nerf crânien.", color: "#d97706" },
];

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const { items, loading, stats } = useSelector((state) => state.analyses);
  const [tumorSlide, setTumorSlide] = useState(0);
  const tumorTrackRef = useRef(null);

  useEffect(() => {
    dispatch(fetchAnalyses());
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const changeTumorSlide = (direction) => {
    const next = (tumorSlide + direction + tumorCards.length) % tumorCards.length;
    const track = tumorTrackRef.current;
    if (track?.children[0]) {
      const step = track.children[0].offsetWidth + 16;
      track.scrollTo({ left: next * step, behavior: "smooth" });
    }
    setTumorSlide(next);
  };

  const fallbackStats = {
    total: items.length,
    today: items.filter((item) => new Date(item.createdAt).toDateString() === new Date().toDateString()).length,
    week: items.length,
    anomalies: items.filter((item) => !["notumor", "no_tumor"].includes(item.className)).length,
    validated: items.filter((item) => item.status === "validated").length,
    patients: new Set(items.map((item) => item.patientId)).size,
    averageConfidence: items.length
      ? items.reduce((sum, item) => sum + Number(item.confidence || 0), 0) / items.length
      : 0,
    highPriority: items.filter((item) => !["notumor", "no_tumor"].includes(item.className) && Number(item.confidence) >= 85).length,
    distribution: Object.fromEntries(
      dashboardClasses.map((className) => [
        className,
        items.filter((item) => item.className === className).length,
      ]),
    ),
    status: {
      analysed: items.filter((item) => item.status === "analysed").length,
      reviewed: items.filter((item) => item.status === "reviewed").length,
      validated: items.filter((item) => item.status === "validated").length,
    },
    weekly: [],
    recent: items.slice(0, 8),
  };
  const dashboard = stats || fallbackStats;
  const recent = dashboard.recent?.length ? dashboard.recent : items.slice(0, 8);
  const distributionMax = Math.max(...Object.values(dashboard.distribution || {}), 1);
  const weeklyMax = Math.max(...(dashboard.weekly || []).map((item) => item.count), 1);
  const distributionEntries = dashboardClasses.map((key) => [
    key,
    dashboard.distribution?.[key] || 0,
  ]);

  const exportDashboardPdf = async () => {
    const response = await fetch(`${API}/api/analyses/dashboard/report`, {
      credentials: "include",
    });
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "neuroscan-dashboard.pdf";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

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
                <p style={{ color: "var(--color-text-muted)", fontWeight: 500 }}>{new Date().toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
                <h1 style={{ margin: 0, fontSize: "1.75rem", color: "var(--color-secondary)" }}>Bonjour, Dr. {user?.nom || ""}</h1>
              </div>
            </div>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-primary" onClick={() => navigate("/upload")}>
              <PlusCircle size={18} /> Nouvelle analyse
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-secondary"
              onClick={exportDashboardPdf}
              title="export dashboard"
              aria-label="export dashboard"
              style={{ width: 44, height: 44, padding: 0, display: "inline-flex", alignItems: "center", justifyContent: "center" }}
            >
              <Download size={18} />
            </motion.button>
          </motion.div>

          {false && (<motion.section variants={itemVariants} className="saas-card" style={{ marginBottom: "1.5rem", padding: "1.5rem", overflow: "hidden", minWidth: 0 }}>
            <div className="saas-card-header" style={{ padding: 0, marginBottom: "1rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h3 style={{ margin: 0 }}>Pathologies prises en charge</h3>
              </div>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button type="button" onClick={() => changeTumorSlide(-1)} aria-label="Pathologies précédentes" style={{ width: 36, height: 36, borderRadius: "50%", border: "1px solid var(--color-border)", background: "white", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><ChevronLeft size={20} /></button>
                <button type="button" onClick={() => changeTumorSlide(1)} aria-label="Pathologies suivantes" style={{ width: 36, height: 36, borderRadius: "50%", border: "1px solid var(--color-border)", background: "white", cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}><ChevronRight size={20} /></button>
              </div>
            </div>
            <div ref={tumorTrackRef} style={{ display: "flex", width: "100%", minWidth: 0, gap: "1rem", overflowX: "hidden", scrollBehavior: "smooth", scrollSnapType: "x mandatory" }}>
              {tumorCards.map((tumor) => (
                <article key={tumor.key} style={{ boxSizing: "border-box", flex: "0 0 calc((100% - 2rem) / 3)", minWidth: 0, border: `1px solid ${tumor.color}33`, borderTop: `4px solid ${tumor.color}`, borderRadius: "var(--radius-md)", padding: "1rem", background: "var(--color-background)", minHeight: 126, scrollSnapAlign: "start" }}>
                  <h4 style={{ margin: "0 0 0.5rem", color: "var(--color-secondary)", fontSize: "1rem" }}>{tumor.title}</h4>
                  <p style={{ margin: 0, color: "var(--color-text-muted)", fontSize: "0.88rem", lineHeight: 1.45 }}>{tumor.description}</p>
                </article>
              ))}
            </div>
          </motion.section>)}

          <motion.div variants={itemVariants} className="kpi-grid">
            <motion.div whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }} className="saas-card kpi-card">
              <div className="kpi-info"><span className="kpi-title">Analyses effectuées</span><span className="kpi-value">{dashboard.total}</span><small>{dashboard.today} aujourd'hui</small></div><Brain />
            </motion.div>
            <motion.div whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }} className="saas-card kpi-card">
              <div className="kpi-info"><span className="kpi-title">Anomalies détectées</span><span className="kpi-value">{dashboard.anomalies}</span><small>{dashboard.highPriority} prioritaires</small></div><AlertTriangle color="var(--color-danger)" />
            </motion.div>
            <motion.div whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }} className="saas-card kpi-card">
              <div className="kpi-info"><span className="kpi-title">Confiance moyenne IA</span><span className="kpi-value">{Number(dashboard.averageConfidence).toFixed(1)}%</span><small>sur toutes les analyses</small></div><CheckCircle2 color="var(--color-success)" />
            </motion.div>
            <motion.div whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)" }} className="saas-card kpi-card">
              <div className="kpi-info"><span className="kpi-title">Patients suivis</span><span className="kpi-value">{dashboard.patients}</span><small>{dashboard.validated} rapports validés</small></div><Users color="var(--color-primary)" />
            </motion.div>
          </motion.div>

          <motion.div variants={itemVariants} style={{ display: "grid", minWidth: 0, gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))", gap: "1.5rem", marginTop: "1.5rem" }}>
            <div className="saas-card" style={{ padding: "1.5rem" }}>
              <div className="saas-card-header" style={{ padding: 0, marginBottom: "1rem" }}>
                <h3>Répartition des diagnostics</h3>
                <Activity size={20} color="var(--color-primary)" />
              </div>
              <div style={{ display: "grid", gap: "0.9rem" }}>
                {distributionEntries.map(([key, value]) => (
                  <div key={key}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.35rem", fontWeight: 600 }}>
                      <span>{classLabels[key] || key}</span>
                      <span>{value}</span>
                    </div>
                    <div style={{ height: 10, borderRadius: 999, background: "var(--color-background)", overflow: "hidden" }}>
                      <div style={{ width: `${(value / distributionMax) * 100}%`, height: "100%", borderRadius: 999, background: key === "notumor" ? "var(--color-success)" : "var(--color-danger)" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="saas-card" style={{ padding: "1.5rem" }}>
              <div className="saas-card-header" style={{ padding: 0, marginBottom: "1rem" }}>
                <h3>Activité sur 7 jours</h3>
                <ShieldCheck size={20} color="var(--color-success)" />
              </div>
              <div style={{ display: "flex", alignItems: "end", gap: "0.75rem", minHeight: 150 }}>
                {(dashboard.weekly || []).map((day) => (
                  <div key={day.date} style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ height: 110, display: "flex", alignItems: "end", justifyContent: "center" }}>
                      <div style={{ width: "70%", height: `${Math.max(8, (day.count / weeklyMax) * 100)}%`, borderRadius: "0.75rem 0.75rem 0 0", background: "linear-gradient(180deg, var(--color-primary), var(--color-primary-light))" }} />
                    </div>
                    <strong style={{ display: "block", marginTop: "0.4rem" }}>{day.count}</strong>
                    <small style={{ color: "var(--color-text-muted)" }}>{day.label}</small>
                  </div>
                ))}
                {(!dashboard.weekly || dashboard.weekly.length === 0) && (
                  <p style={{ color: "var(--color-text-muted)" }}>Aucune donnée hebdomadaire disponible.</p>
                )}
              </div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="saas-card" style={{ marginTop: "1.5rem", padding: 0, overflow: "hidden" }}>
            <div className="saas-card-header" style={{ padding: "1.5rem" }}>
              <h3>Analyses récentes</h3><span style={{ background: "rgba(34, 197, 94, 0.1)", color: "#16a34a", border: "1px solid rgba(34, 197, 94, 0.2)", padding: "0.35rem 0.85rem", borderRadius: "1rem", fontSize: "0.85rem", fontWeight: 600 }}>{dashboard.validated} rapport(s) validé(s)</span>
            </div>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead><tr><th>Patient</th><th>Date</th><th>Classe prédite</th><th>Confiance</th><th>Statut</th><th>Action</th></tr></thead>
                <motion.tbody variants={containerVariants} initial="hidden" animate="visible">
                  {recent.map((item) => (
                    <motion.tr variants={itemVariants} key={item._id}>
                      <td style={{ fontWeight: 500, color: "var(--color-secondary)" }}>{item.patientName || item.patientId}</td>
                      <td>{new Date(item.createdAt).toLocaleDateString("fr-FR")}</td>
                      <td><span style={{ background: "var(--color-background)", padding: "0.25rem 0.5rem", borderRadius: "0.25rem", border: "1px solid var(--color-border)", fontSize: "0.85rem" }}>{classLabels[item.className] || item.className}</span></td>
                      <td><strong>{Number(item.confidence).toFixed(2)}%</strong></td>
                      <td>
                        {item.status === "validated" ? (
                          <span className="status-badge validated"><CheckCircle2 size={16} /> Validé</span>
                        ) : item.status === "reviewed" ? (
                          <span className="status-badge pending"><CheckCircle2 size={16} /> Relu</span>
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
