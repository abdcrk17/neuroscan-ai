import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, File, AlertCircle, CheckCircle2, User } from 'lucide-react';
import Header from '../../layouts/Header';
import Sidebar from '../../layouts/Sidebar';
import { motion } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import './UploadPage.css';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};

const UploadPage = () => {
  const navigate = useNavigate();
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [patientId, setPatientId] = useState('');
  const [patientAge, setPatientAge] = useState('');
  
  // Status states: 'idle', 'uploading', 'analyzing'
  const [status, setStatus] = useState('idle');

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!file || !patientId) return;

    /*
      TODO: Intégration Backend (Express/Mongo)
      Exemple de fetch API:
      
      const formData = new FormData();
      formData.append('mri_image', file);
      formData.append('patientId', patientId);
      formData.append('patientAge', patientAge);
      
      // 1. Upload
      setStatus('uploading');
      await fetch('/api/upload', { method: 'POST', body: formData });
      
      // 2. Lancement Analyse
      setStatus('analyzing');
      const response = await fetch('/api/analyze', { method: 'POST', ... });
      const result = await response.json();
      
      // 3. Redirection
      navigate(`/results/${result.id}`);
    */

    // Simulation de l'appel API pour la démo
    setStatus('uploading');
    
    setTimeout(() => {
      setStatus('analyzing');
      setTimeout(() => {
        // Redirection mock vers un ID généré
        navigate(`/results/sim-${Date.now()}`);
      }, 2000);
    }, 1500);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      
      <div className="dashboard-main" style={{ backgroundColor: '#f8fafc' }}>
        <Header />
        
        <main className="page-container" style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 2.5rem' }}>
          <div className="upload-header" style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontSize: '1.8rem', color: 'var(--color-secondary)', marginBottom: '0.5rem' }}>Nouvelle Analyse IRM</h2>
          <p>Importez l'imagerie médicale du patient pour détection assistée par IA</p>
        </div>

        <motion.div 
          className="upload-content"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.form variants={fadeUp} className="upload-form card" onSubmit={handleSubmit}>
            
            {/* Formulaire Patient */}
            <div className="form-section">
              <h3 className="section-title">
                <User size={18} />
                Informations Patient
              </h3>
              <div className="form-grid">
                <div className="input-group">
                  <label htmlFor="patientId">ID Patient / N° Dossier</label>
                  <input 
                    type="text" 
                    id="patientId" 
                    placeholder="Ex: PAT-2023-089" 
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    required
                  />
                </div>
                <div className="input-group">
                  <label htmlFor="patientAge">Âge du patient</label>
                  <input 
                    type="number" 
                    id="patientAge" 
                    placeholder="Années" 
                    min="0"
                    max="120"
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Zone Drag & Drop */}
            <div className="form-section">
               <h3 className="section-title">
                <File size={18} />
                Fichier IRM
              </h3>
              
              <motion.div 
                className={`drop-zone ${dragActive ? 'active' : ''} ${file ? 'has-file' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <input 
                  type="file" 
                  id="file-upload" 
                  className="file-input-hidden"
                  accept=".dcm, .png, .jpg, .jpeg"
                  onChange={handleChange}
                />
                
                {!file ? (
                  <label htmlFor="file-upload" className="drop-zone-content">
                    <UploadCloud size={48} color="var(--color-primary-light)" />
                    <p className="drop-main-text">Glissez-déposez le fichier ici</p>
                    <p className="drop-sub-text">ou cliquez pour parcourir (DICOM, PNG, JPEG)</p>
                  </label>
                ) : (
                  <div className="file-selected">
                    <CheckCircle2 size={32} color="var(--color-success)" />
                    <span className="file-name">{file.name}</span>
                    <button 
                      type="button" 
                      className="btn-remove" 
                      onClick={() => setFile(null)}
                      disabled={status !== 'idle'}
                    >
                      Retirer
                    </button>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Statut de progression (Visible seulement pendant la soumission) */}
            {status !== 'idle' && (
              <div className="status-container">
                <div className="progress-bar-bg">
                  <div className={`progress-bar-fill ${status === 'analyzing' ? 'analyzing' : 'uploading'}`}></div>
                </div>
                <p className="status-text">
                  {status === 'uploading' ? 'Téléchargement sécurisé en cours...' : 'Analyse par modèle IA en cours...'}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="form-actions">
               <button 
                type="submit" 
                className="btn-primary"
                disabled={!file || !patientId || status !== 'idle'}
              >
                Démarrer l'Analyse
              </button>
            </div>
            
          </motion.form>

          {/* Info Side Panel */}
          <motion.aside variants={fadeUp} className="upload-info">
            <Tilt tiltMaxAngleX={3} tiltMaxAngleY={3} glareEnable={true} glareMaxOpacity={0.05} scale={1.02} transitionSpeed={1000} className="info-card">
              <AlertCircle size={24} color="var(--color-primary)" />
              <h4>Instructions Cliniques</h4>
              <ul>
                <li>Assurez-vous que l'image est de haute qualité, sans artefacts majeurs.</li>
                <li>Le format DICOM est recommandé pour conserver les métadonnées.</li>
                <li>Pensez à anonymiser toutes les informations non requises avant l'upload si votre système PAC local ne le fait pas.</li>
              </ul>
            </Tilt>
          </motion.aside>
        </motion.div>
        </main>
      </div>
    </div>
  );
};

export default UploadPage;
