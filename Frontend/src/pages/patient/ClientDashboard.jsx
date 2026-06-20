import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Activity, FileText, User, ShieldCheck, CheckCircle2, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { fetchAnalyses } from "../../Redux/Analyses/actions";
import ClientSidebar from "../../layouts/ClientSidebar";
import Header from "../../layouts/Header";
import "../../styles/dashboard.css";
import "../../styles/client-dashboard.css";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const leftColumnVariants = {
  hidden: { x: -30, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

const rightColumnVariants = {
  hidden: { x: 30, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

const rowVariants = {
  hidden: { y: 10, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

const ClientDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.user.user);
  const { items, loading, error } = useSelector((state) => state.analyses);

  useEffect(() => {
    dispatch(fetchAnalyses());
  }, [dispatch]);

  const getInitials = (patientInfo) => {
    if (!patientInfo) return "P";
    return `${patientInfo.prenom?.[0] || ""}${patientInfo.nom?.[0] || ""}`.toUpperCase() || "P";
  };

  const calculateAge = (datenaiss) => {
    if (!datenaiss) return "Non renseigné";
    const birthDate = new Date(datenaiss);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return `${age} ans`;
  };

  return (
    <div className="dashboard-layout">
      <ClientSidebar />
      <div className="dashboard-main">
        <Header />
        <motion.div 
          className="page-container" 
          style={{ maxWidth: 1200, margin: "0 auto", padding: "2rem 2.5rem" }}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          
          <motion.div variants={leftColumnVariants} style={{ marginBottom: "2rem" }}>
            <p style={{ color: "var(--color-text-muted)" }}>{new Date().toLocaleDateString("fr-FR")}</p>
            <h1>Bonjour, {user?.prenom || "Patient"}</h1>
          </motion.div>

          <div className="client-dashboard-grid">
            
            {/* Colonne de gauche : Profil et Alerte */}
            <motion.div className="left-column" variants={leftColumnVariants}>
              <motion.div whileHover={{ scale: 1.01 }} className="profile-card">
                <div className="profile-avatar">{getInitials(user)}</div>
                <h2 style={{ fontSize: "1.5rem", marginBottom: "1.5rem", color: "var(--color-secondary)" }}>
                  {user?.prenom} {user?.nom}
                </h2>
                <div className="profile-details">
                  <div className="profile-item">
                    <span className="profile-label">Email</span>
                    <span className="profile-val">{user?.email || "Non renseigné"}</span>
                  </div>
                  <div className="profile-item">
                    <span className="profile-label">Numéro CIN</span>
                    <span className="profile-val">{user?.cin || "Non renseigné"}</span>
                  </div>
                  <div className="profile-item">
                    <span className="profile-label">Âge</span>
                    <span className="profile-val">{user?.age ? `${user.age} ans` : calculateAge(user?.datenaiss)}</span>
                  </div>
                </div>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} className="patient-alert-card">
                <div className="alert-icon">
                  <ShieldCheck size={28} color="var(--color-primary)" />
                </div>
                <div className="alert-text">
                  <h4>Analyse Sécurisée</h4>
                  <p>Vos IRMs sont pré-analysées par notre IA puis vérifiées par votre médecin spécialiste avant l'émission de résultats.</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Colonne de droite : Stats et Tableau */}
            <motion.div className="right-column" variants={rightColumnVariants}>
              <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
                <motion.div whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(59, 130, 246, 0.4)" }} className="saas-card kpi-card" style={{ background: "linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)", color: "white", border: "none" }}>
                  <div className="kpi-info">
                    <span className="kpi-title" style={{ color: "rgba(255,255,255,0.9)" }}>Mes examens</span>
                    <span className="kpi-value" style={{ color: "white" }}>{items.length}</span>
                  </div>
                  <Activity size={36} color="rgba(255,255,255,0.8)" />
                </motion.div>
                <motion.div whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(16, 185, 129, 0.4)" }} className="saas-card kpi-card" style={{ background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", color: "white", border: "none" }}>
                  <div className="kpi-info">
                    <span className="kpi-title" style={{ color: "rgba(255,255,255,0.9)" }}>Rapports validés</span>
                    <span className="kpi-value" style={{ color: "white" }}>{items.filter((item) => item.status === "validated").length}</span>
                  </div>
                  <FileText size={36} color="rgba(255,255,255,0.8)" />
                </motion.div>
              </div>

              {error && <div className="login-error" style={{ marginTop: "1rem" }}>{error}</div>}
              
              <div className="saas-card" style={{ marginTop: "1.5rem", padding: 0, overflow: "hidden" }}>
                <div className="saas-card-header" style={{ padding: "1.5rem" }}>
                  <h3>Historique des examens</h3>
                </div>
                <div className="data-table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Référence</th>
                        <th>Médecin traitant</th>
                        <th>Date</th>
                        <th>Statut</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <motion.tbody variants={containerVariants} initial="hidden" animate="visible">
                      {items.map((item) => (
                        <motion.tr variants={rowVariants} key={item._id}>
                          <td style={{ fontFamily: "monospace", fontSize: "0.9rem" }}>{item._id.slice(-6).toUpperCase()}</td>
                          <td>Dr. {item.doctorName}</td>
                          <td>{new Date(item.createdAt).toLocaleDateString("fr-FR")}</td>
                          <td>
                            {item.status === "validated" ? (
                              <span className="status-badge validated"><CheckCircle2 size={16} /> Validé</span>
                            ) : (
                              <span className="status-badge pending"><Clock size={16} /> En attente</span>
                            )}
                          </td>
                          <td>
                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-secondary" onClick={() => navigate(`/results/${item._id}`)}>
                              Consulter
                            </motion.button>
                          </td>
                        </motion.tr>
                      ))}
                    </motion.tbody>
                  </table>
                  {!loading && items.length === 0 && (
                    <div style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-muted)" }}>
                      Aucun examen médical n'est actuellement rattaché à votre profil.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ClientDashboard;
