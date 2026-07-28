import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, Download, History, Save, ShieldAlert, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import axios from "axios";
import { API, fetchAnalysis, reviewAnalysis, validateAnalysis } from "../../Redux/Analyses/actions";
import Header from "../../layouts/Header";
import "./ResultsPage.css";

const labels = {
  glioma: "Gliome",
  meningioma: "Méningiome",
  notumor: "Aucune tumeur détectée",
  pituitary: "Tumeur hypophysaire",
  abscess: "Abcès cérébral",
  cyst: "Kyste cérébral",
  ependymoma: "Épendymome",
  neurocytoma: "Neurocytome",
  no_tumor: "Aucune tumeur détectée",
  oligodendroglioma: "Oligodendrogliome",
  schwannoma: "Schwannome",
};

const eventLabels = {
  ANALYSIS_CREATED: "Analyse créée",
  DIAGNOSIS_REVIEWED: "Diagnostic relu",
  REPORT_VALIDATED: "Rapport validé",
};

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

const ResultsPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { current: result, loading, error } = useSelector((state) => state.analyses);
  const role = localStorage.getItem("userRole") || "patient";
  const [doctorNotes, setDoctorNotes] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [imageView, setImageView] = useState("source");
  const [finalClassName, setFinalClassName] = useState("");
  const [finalConfidence, setFinalConfidence] = useState("");
  const [decision, setDecision] = useState("confirmed");

  useEffect(() => {
    dispatch(fetchAnalysis(id));
  }, [dispatch, id]);

  useEffect(() => {
    setDoctorNotes(result?.doctorNotes || "");
    setFinalClassName(result?.doctorReview?.finalClassName || result?.className || "");
    setFinalConfidence(result?.doctorReview?.finalConfidence ?? result?.confidence ?? "");
    setDecision(result?.doctorReview?.decision || "confirmed");
  }, [result]);

  if (loading && !result) return <div className="layout-full"><Header /><div className="loading-state"><div className="spinner" /><p>Récupération du résultat...</p></div></div>;
  if (error && !result) return <div className="layout-full"><Header /><div className="loading-state"><p>{error}</p></div></div>;
  if (!result) return null;

  const hasAnomaly = result.className !== "notumor";
  const binaryDetection = result.binaryDetection;
  const measurement = result.measurement;
  const modelsDisagree =
    binaryDetection &&
    hasAnomaly !== Boolean(binaryDetection.tumor_detected);
  const createdAt = new Date(result.createdAt).toLocaleString("fr-FR");
  const allPredictions = Object.entries(result.allPredictions || {}).sort((a, b) => b[1] - a[1]);
  const auditTrail = result.auditTrail || [];
  const reviewSaved =
    result.doctorReview?.reviewedAt &&
    result.doctorReview?.finalClassName === finalClassName &&
    Number(result.doctorReview?.finalConfidence).toFixed(2) === Number(finalConfidence || 0).toFixed(2);

  const saveReview = () => {
    dispatch(reviewAnalysis({
      id,
      finalClassName,
      finalConfidence: Number(finalConfidence),
      decision,
    }));
  };

  const exportPdf = async () => {
    setExporting(true);
    setExportError("");
    try {
      const response = await axios.get(
        `${API}/api/analyses/${result._id}/report`,
        { responseType: "blob", withCredentials: true },
      );
      const disposition = response.headers["content-disposition"] || "";
      const encodedName = disposition.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
      const regularName = disposition.match(/filename="?([^";]+)"?/i)?.[1];
      const filename = encodedName
        ? decodeURIComponent(encodedName)
        : regularName || `neuroscan-${result._id}.pdf`;
      const url = URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (downloadError) {
      setExportError(
        downloadError.response?.data?.message || "Impossible d'exporter le rapport PDF.",
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="layout-full">
      <Header />
      <main className="results-main page-container">
        <div className="results-header">
          <button className="btn-back" onClick={() => navigate(role === "medecin" ? "/dashboard" : "/dashboard-client")}>
            <ChevronLeft size={20} /> Retour
          </button>
          <div className="results-actions">
            <button className="btn-secondary" onClick={exportPdf} disabled={exporting}>
              <Download size={18} />
              {exporting ? "Génération..." : "Exporter PDF"}
            </button>
          </div>
        </div>
        {exportError && <div className="login-error">{exportError}</div>}
        <motion.div
          className="results-content"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={leftColumnVariants} className="mri-viewer card">
            <div className="viewer-header">
              <h3>{imageView === "neuroscan" ? "Visualisation NeuroScan" : "Image source"}</h3>
              {result.hasAnnotatedImage && (
                <div className="viewer-controls">
                  <button
                    className={`viewer-btn ${imageView === "source" ? "active" : ""}`}
                    onClick={() => setImageView("source")}
                  >
                    Image source
                  </button>
                  <button
                    className={`viewer-btn ${imageView === "neuroscan" ? "active" : ""}`}
                    onClick={() => setImageView("neuroscan")}
                  >
                    Analyse NeuroScan
                  </button>
                </div>
              )}
            </div>
            <div className="mri-image-container">
              <motion.img
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                src={`${API}/api/analyses/${result._id}/${imageView === "neuroscan" && result.hasAnnotatedImage ? "neuroscan-image" : "image"}`}
                alt="IRM analysée"
                style={{ width: "100%", maxHeight: 520, objectFit: "contain" }}
              />
            </div>
            <div className="patient-summary">
              <div className="summary-item"><span className="label">Patient</span><span className="value">{result.patientName || result.patientId}</span></div>
              <div className="summary-item"><span className="label">Date</span><span className="value">{createdAt}</span></div>
            </div>
          </motion.div>

          <motion.div variants={rightColumnVariants} className="ai-report-container">
            <div className={`status-banner card ${hasAnomaly ? "danger" : "success"}`}>
              <div className="status-icon">{hasAnomaly ? <ShieldAlert size={36} /> : <ShieldCheck size={36} />}</div>
              <div className="status-info"><h2>{hasAnomaly ? "Anomalie détectée" : "Aucune tumeur détectée"}</h2><p>Classification assistée par IA</p></div>
            </div>

            <div className="metrics-card card">
              <div className="metric-row"><div className="metric-label">Confiance IA</div><strong>{Number(result.confidence).toFixed(2)}%</strong></div>
              <div className="confidence-bar-bg">
                <motion.div
                  className={`confidence-bar-fill ${hasAnomaly ? "bg-danger" : "bg-success"}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${result.confidence}%` }}
                  transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
                />
              </div>
              <div className="anomaly-details"><h4>Classification</h4><p className="anomaly-type">{labels[result.className] || result.className}</p></div>
              {binaryDetection && (
                <div className="anomaly-details">
                  <h4>Double vérification IA</h4>
                  <p className="anomaly-type">
                    {binaryDetection.tumor_detected ? "Tumeur détectée" : "Aucune tumeur détectée"}
                    {" - "}
                    {Number(binaryDetection.confidence).toFixed(2)}%
                  </p>
                </div>
              )}
              {modelsDisagree && (
                <div className="login-error" style={{ marginTop: "1rem" }}>
                  Les deux modèles ne sont pas d'accord. Une vérification médicale attentive est nécessaire.
                </div>
              )}
              {allPredictions.length > 0 && (
                <div className="anomaly-details">
                  <h4>Probabilités par classe</h4>
                  <div style={{ display: "grid", gap: "0.7rem" }}>
                    {allPredictions.map(([key, value]) => (
                      <div key={key}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", fontWeight: 600, marginBottom: "0.3rem" }}>
                          <span>{labels[key] || key}</span>
                          <span>{Number(value * 100).toFixed(2)}%</span>
                        </div>
                        <div className="confidence-bar-bg" style={{ height: 8 }}>
                          <div className={`confidence-bar-fill ${key === "notumor" ? "bg-success" : "bg-danger"}`} style={{ width: `${Math.min(100, Math.max(0, Number(value) * 100))}%`, height: "100%" }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {measurement?.status === "estimated" && (
                <div className="anomaly-details">
                  <h4>Estimation NeuroScan</h4>
                  <p>Aire estimée : <strong>{Number(measurement.tumor_area_mm2).toFixed(2)} mm²</strong></p>
                  <p>Ratio zone/cerveau : <strong>{Number(measurement.ratio_percent).toFixed(2)}%</strong></p>
                  <small style={{ color: "var(--color-text-muted)" }}>
                    Estimation NeuroScan de la zone suspecte, avec un espacement pixel supposé de {measurement.pixel_spacing_mm} mm. Cette mesure reste indicative et ne constitue pas une segmentation médicale validée.
                  </small>
                </div>
              )}
            </div>

            <div className="notes-card card">
              <h3>Recommandations automatiques</h3>
              <ul>{result.advice?.map((item) => <li key={item}>{item}</li>)}</ul>

              {role === "medecin" && (
                <div className="doctor-validation">
                  <h3>Décision médicale</h3>
                  <div style={{ display: "grid", gap: "0.75rem", marginBottom: "1rem" }}>
                    <label htmlFor="final-class">Diagnostic final</label>
                    <select id="final-class" value={finalClassName} onChange={(event) => setFinalClassName(event.target.value)}>
                      <option value="glioma">Gliome</option>
                      <option value="meningioma">Méningiome</option>
                      <option value="notumor">Aucune tumeur</option>
                      <option value="pituitary">Tumeur hypophysaire</option>
                    </select>
                    <label htmlFor="final-confidence">Confiance finale (%)</label>
                    <input id="final-confidence" type="number" min="0" max="100" step="0.01" value={finalConfidence} onChange={(event) => setFinalConfidence(event.target.value)} />
                    <label htmlFor="decision">Décision</label>
                    <select id="decision" value={decision} onChange={(event) => setDecision(event.target.value)}>
                      <option value="confirmed">Confirmer l'IA</option>
                      <option value="corrected">Corriger le diagnostic IA</option>
                      <option value="needs_followup">Demander un suivi</option>
                      <option value="rejected">Rejeter l'analyse</option>
                    </select>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="btn-secondary"
                      onClick={saveReview}
                      disabled={!finalClassName}
                    >
                      <Save size={16} /> {reviewSaved ? "Décision enregistrée" : "Enregistrer la décision"}
                    </motion.button>
                  </div>
                  <label htmlFor="doctor-notes">Conclusion du praticien</label>
                  <textarea id="doctor-notes" value={doctorNotes} onChange={(event) => setDoctorNotes(event.target.value)} />
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`btn-large ${hasAnomaly ? "btn-danger" : "btn-success"}`}
                    onClick={() => dispatch(validateAnalysis({ id, doctorNotes }))}
                  >
                    {result.status === "validated" ? "Rapport validé" : "Valider le rapport"}
                  </motion.button>
                </div>
              )}

              {role === "patient" && result.status === "validated" && (
                <div className="doctor-validation">
                  <h3>Conclusion du praticien</h3>
                  {result.doctorReview?.finalClassName && (
                    <p className="ai-notes">
                      Diagnostic final : <strong>{labels[result.doctorReview.finalClassName] || result.doctorReview.finalClassName}</strong>
                    </p>
                  )}
                  <p className="ai-notes">
                    {result.doctorNotes || "Le médecin a validé ce rapport sans ajouter de conclusion."}
                  </p>
                  {result.validatedAt && (
                    <small style={{ color: "var(--color-text-muted)" }}>
                      Validé le {new Date(result.validatedAt).toLocaleString("fr-FR")}
                    </small>
                  )}
                </div>
              )}

              {role === "patient" && result.status !== "validated" && (
                <div className="doctor-validation">
                  <h3>Conclusion du praticien</h3>
                  <p className="ai-notes">
                    Ce rapport est encore en attente de validation par le médecin.
                  </p>
                </div>
              )}

              {auditTrail.length > 0 && (
                <div className="doctor-validation">
                  <h3><History size={18} /> Journal de l'analyse</h3>
                  <div style={{ display: "grid", gap: "0.75rem" }}>
                    {auditTrail.slice().reverse().map((event, index) => (
                      <div key={`${event.action}-${index}`} style={{ border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", padding: "0.85rem", background: "var(--color-background)" }}>
                        <strong>{eventLabels[event.action] || event.action}</strong>
                        <p style={{ margin: "0.25rem 0", color: "var(--color-text-muted)" }}>{event.actorName || event.actorRole}</p>
                        <small>{event.createdAt ? new Date(event.createdAt).toLocaleString("fr-FR") : ""}</small>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
};

export default ResultsPage;
