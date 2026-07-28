import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarClock, ChevronLeft, FileText, UserRound } from "lucide-react";
import { motion } from "framer-motion";
import { fetchPatientTimeline } from "../../Redux/Analyses/actions";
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

const PatientProfilePage = () => {
  const { patientId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const role = localStorage.getItem("userRole");
  const { patientTimeline, loading, error } = useSelector((state) => state.analyses);
  const currentUser = useSelector((state) => state.user.user);

  useEffect(() => {
    dispatch(fetchPatientTimeline(patientId || currentUser?._id));
  }, [dispatch, patientId, currentUser?._id]);

  const patient = patientTimeline?.patient || currentUser || {};
  const analyses = patientTimeline?.analyses || [];
  const timeline = patientTimeline?.timeline || [];
  const anomalies = analyses.filter((item) => item.className !== "notumor").length;
  const validated = analyses.filter((item) => item.status === "validated").length;
  const latest = analyses[0];

  return (
    <div className="dashboard-layout">
      {role === "medecin" ? <Sidebar /> : <ClientSidebar />}
      <main className="dashboard-main">
        <Header />
        <motion.div
          className="page-container"
          style={{ padding: "2rem", maxWidth: 1400, margin: "0 auto" }}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button className="btn-back" onClick={() => navigate(-1)} style={{ marginBottom: "1rem" }}>
            <ChevronLeft size={20} /> Retour
          </button>

          <div className="saas-card" style={{ padding: "2rem", marginBottom: "1.5rem" }}>
            <div style={{ display: "flex", gap: "1.5rem", alignItems: "center", flexWrap: "wrap" }}>
              <div style={{ width: 72, height: 72, borderRadius: "50%", background: "var(--color-primary-light)", color: "var(--color-primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <UserRound size={36} />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ color: "var(--color-text-muted)", margin: 0 }}>Dossier patient</p>
                <h1 style={{ margin: "0.25rem 0", color: "var(--color-secondary)" }}>{`${patient.prenom || ""} ${patient.nom || ""}`.trim() || latest?.patientName || "Patient"}</h1>
                <p style={{ color: "var(--color-text-muted)", margin: 0 }}>{patient.email || patient.cin || patientId}</p>
              </div>
              <button className="btn-primary" onClick={() => navigate("/upload")}>
                Nouvelle analyse
              </button>
            </div>
          </div>

          <div className="kpi-grid" style={{ marginBottom: "1.5rem" }}>
            <div className="saas-card kpi-card">
              <div className="kpi-info"><span className="kpi-title">Analyses</span><span className="kpi-value">{analyses.length}</span></div><FileText />
            </div>
            <div className="saas-card kpi-card">
              <div className="kpi-info"><span className="kpi-title">Anomalies</span><span className="kpi-value">{anomalies}</span></div><CalendarClock color="var(--color-danger)" />
            </div>
            <div className="saas-card kpi-card">
              <div className="kpi-info"><span className="kpi-title">Rapports validés</span><span className="kpi-value">{validated}</span></div><FileText color="var(--color-success)" />
            </div>
          </div>

          {error && <div className="login-error">{error}</div>}

          <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.2fr) minmax(320px, 0.8fr)", gap: "1.5rem" }}>
            <div className="saas-card" style={{ padding: 0, overflow: "hidden" }}>
              <div className="saas-card-header" style={{ padding: "1.5rem" }}>
                <h3>Examens du patient</h3>
              </div>
              <div className="data-table-wrapper">
                <table className="data-table">
                  <thead><tr><th>Date</th><th>Résultat</th><th>Confiance</th><th>Statut</th><th>Action</th></tr></thead>
                  <tbody>
                    {analyses.map((item) => (
                      <tr key={item._id}>
                        <td>{new Date(item.createdAt).toLocaleDateString("fr-FR")}</td>
                        <td>{classLabels[item.doctorReview?.finalClassName || item.className] || item.className}</td>
                        <td>{Number(item.doctorReview?.finalConfidence || item.confidence).toFixed(2)}%</td>
                        <td>{item.status === "validated" ? "Validé" : item.status === "reviewed" ? "Relu" : "À valider"}</td>
                        <td><button className="btn-secondary" onClick={() => navigate(`/results/${item._id}`)}>Ouvrir</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!loading && analyses.length === 0 && <div style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-muted)" }}>Aucun examen trouvé pour ce patient.</div>}
              </div>
            </div>

            <div className="saas-card" style={{ padding: "1.5rem" }}>
              <div className="saas-card-header" style={{ padding: 0, marginBottom: "1rem" }}>
                <h3>Timeline médicale</h3>
              </div>
              <div style={{ display: "grid", gap: "1rem" }}>
                {timeline.map((event, index) => (
                  <div key={`${event.type}-${event.analysisId}-${index}`} style={{ borderLeft: "3px solid var(--color-primary)", paddingLeft: "1rem" }}>
                    <strong>{event.title}</strong>
                    <p style={{ margin: "0.25rem 0", color: "var(--color-text-muted)" }}>{classLabels[event.className] || event.className || ""}</p>
                    <small>{new Date(event.createdAt).toLocaleString("fr-FR")}</small>
                  </div>
                ))}
                {!loading && timeline.length === 0 && <p style={{ color: "var(--color-text-muted)" }}>Aucun événement pour le moment.</p>}
              </div>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default PatientProfilePage;
