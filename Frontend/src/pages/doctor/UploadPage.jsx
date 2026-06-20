import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, File, UploadCloud, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createAnalysis } from "../../Redux/Analyses/actions";
import { fetchPatients } from "../../Redux/Users/actions";
import Header from "../../layouts/Header";
import Sidebar from "../../layouts/Sidebar";
import "./UploadPage.css";

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 300, damping: 24, staggerChildren: 0.1 },
  },
};

const childVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

const UploadPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const analysisError = useSelector((state) => state.analyses.error);
  const { patients, patientsLoading, patientsError } = useSelector((state) => state.user);
  const [file, setFile] = useState(null);
  const [patientId, setPatientId] = useState("");
  const [patientAge, setPatientAge] = useState("");
  const [status, setStatus] = useState("idle");
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    dispatch(fetchPatients());
  }, [dispatch]);

  const calculateAge = (patient) => {
    if (patient.age) return String(patient.age);
    if (!patient.datenaiss) return "";
    const birthDate = new Date(patient.datenaiss);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
      age -= 1;
    }
    return age >= 0 ? String(age) : "";
  };

  const handlePatientChange = (event) => {
    const id = event.target.value;
    setPatientId(id);
    const patient = patients.find((item) => item._id === id);
    setPatientAge(patient ? calculateAge(patient) : "");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file || !patientId) return;
    setStatus("analyzing");
    const result = await dispatch(createAnalysis({ file, patientId, patientAge }));
    if (result.meta.requestStatus === "fulfilled") {
      navigate(`/results/${result.payload._id}`);
    } else {
      setStatus("idle");
    }
  };

  const selectFile = (files) => {
    if (files?.[0]) setFile(files[0]);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <div className="dashboard-main">
        <Header />
        <motion.main 
          className="page-container" 
          style={{ maxWidth: 1200, margin: "0 auto", padding: "2rem 2.5rem" }}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={childVariants} className="upload-header">
            <h2>Nouvelle Analyse IRM</h2>
            <p>Sélectionnez un patient puis importez son image IRM.</p>
          </motion.div>
          <div className="upload-content">
            <motion.form variants={childVariants} className="upload-form card" onSubmit={handleSubmit}>
              <div className="form-section">
                <h3 className="section-title"><User size={18} /> Informations Patient</h3>
                <div className="form-grid">
                  <div className="input-group">
                    <label htmlFor="patientId">Nom du patient</label>
                    <select
                      id="patientId"
                      value={patientId}
                      onChange={handlePatientChange}
                      disabled={patientsLoading}
                      required
                    >
                      <option value="">
                        {patientsLoading ? "Chargement des patients..." : "Sélectionner un patient"}
                      </option>
                      {patients.map((patient) => (
                        <option key={patient._id} value={patient._id}>
                          {patient.prenom} {patient.nom}
                          {patient.cin ? ` — CIN: ${patient.cin}` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="input-group">
                    <label htmlFor="patientAge">Âge du patient</label>
                    <input
                      id="patientAge"
                      type="number"
                      min="0"
                      max="120"
                      value={patientAge}
                      onChange={(event) => setPatientAge(event.target.value)}
                      placeholder="Calculé depuis le profil patient"
                      required
                    />
                  </div>
                </div>
                {patientsError && <div className="login-error"><AlertCircle size={18} />{patientsError}</div>}
                {!patientsLoading && !patientsError && patients.length === 0 && (
                  <p style={{ color: "var(--color-text-muted)", marginTop: "0.75rem" }}>
                    Aucun patient inscrit dans la base de données.
                  </p>
                )}
              </div>

              <div className="form-section">
                <h3 className="section-title"><File size={18} /> Image IRM</h3>
                <motion.div
                  className={`drop-zone ${dragActive ? "active" : ""} ${file ? "has-file" : ""}`}
                  onDragEnter={(event) => { event.preventDefault(); setDragActive(true); }}
                  onDragOver={(event) => event.preventDefault()}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(event) => {
                    event.preventDefault();
                    setDragActive(false);
                    selectFile(event.dataTransfer.files);
                  }}
                  animate={{ scale: dragActive ? 1.02 : 1, borderColor: dragActive ? "var(--color-primary)" : "var(--color-border)" }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                >
                  <input
                    id="file-upload"
                    className="file-input-hidden"
                    type="file"
                    accept=".png,.jpg,.jpeg"
                    onChange={(event) => selectFile(event.target.files)}
                  />
                  {!file ? (
                    <label htmlFor="file-upload" className="drop-zone-content">
                      <motion.div animate={dragActive ? { y: -10, scale: 1.1 } : { y: 0, scale: 1 }}>
                        <UploadCloud size={48} />
                      </motion.div>
                      <p className="drop-main-text">Glissez-déposez l'image ici</p>
                      <p className="drop-sub-text">ou cliquez pour parcourir (PNG, JPEG)</p>
                    </label>
                  ) : (
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="file-selected">
                      <CheckCircle2 size={32} />
                      <span className="file-name">{file.name}</span>
                      <button type="button" className="btn-remove" onClick={() => setFile(null)} disabled={status !== "idle"}>Retirer</button>
                    </motion.div>
                  )}
                </motion.div>
              </div>

              <AnimatePresence>
                {status !== "idle" && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }} 
                    animate={{ opacity: 1, height: "auto" }} 
                    exit={{ opacity: 0, height: 0 }}
                    className="status-container"
                  >
                    <div className="progress-bar-bg"><div className="progress-bar-fill analyzing" /></div>
                    <p className="status-text">Analyse par le modèle IA en cours...</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {analysisError && status === "idle" && <div className="login-error"><AlertCircle size={18} />{analysisError}</div>}
              
              <div className="form-actions">
                <motion.button 
                  whileHover={{ scale: 1.02 }} 
                  whileTap={{ scale: 0.98 }} 
                  className="btn-primary" 
                  disabled={!file || !patientId || !patientAge || status !== "idle"}
                >
                  Démarrer l'analyse
                </motion.button>
              </div>
            </motion.form>
            <motion.aside variants={childVariants} className="upload-info">
              <div className="info-card">
                <AlertCircle size={24} />
                <h4>Important</h4>
                <p>Ce résultat est une aide à la décision et doit être validé par un professionnel de santé.</p>
              </div>
            </motion.aside>
          </div>
        </motion.main>
      </div>
    </div>
  );
};

export default UploadPage;
