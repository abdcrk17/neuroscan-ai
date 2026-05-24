import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShieldAlert, ShieldCheck, ChevronLeft, Download, Eye } from 'lucide-react';
import Header from '../../layouts/Header';
import { motion } from 'framer-motion';
import './ResultsPage.css';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const ResultsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const userRole = localStorage.getItem('userRole') || 'medecin';
  
  // Mock data state
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    /* 
      TODO: Remplacer par un véritable appel API au backend
      Exemple:
      const fetchResult = async () => {
        try {
          const response = await fetch(`/api/results/${id}`);
          const data = await response.json();
          setResult(data);
        } catch (error) { ... }
      }
    */
    
    // Simulate API fetch delay
    const timer = setTimeout(() => {
      // Mock data pour la présentation
      setResult({
        id: id || 'SIM-8991',
        patientId: 'PAT-2023-089',
        date: new Date().toLocaleDateString(),
        // On simule une détection (peut être basculé pour tester l'autre état)
        hasAnomaly: true, 
        confidence: 98.4,
        type: 'Gliome suspecté (Grade bas)',
        notes: 'Analyse automatique : Zone hyperintense détectée dans le lobe frontal droit.'
      });
      setLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, [id]);

  if (loading) {
    return (
      <div className="layout-full">
        <Header />
        <div className="loading-state">
           <div className="spinner"></div>
           <p>Récupération des résultats d'analyse...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="layout-full">
      <Header />
      
      <main className="results-main page-container">
        
        <div className="results-header">
          <button className="btn-back" onClick={() => navigate(userRole === 'patient' ? '/dashboard-client' : '/dashboard')}>
            <ChevronLeft size={20} />
            Retour à l'Espace {userRole === 'patient' ? 'Patient' : 'Professionnel'}
          </button>
          
          <div className="results-actions">
            <button className="btn-secondary">
              <Download size={18} />
              Exporter PDF
            </button>
          </div>
        </div>

        <motion.div 
          className="results-content"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          
          {/* Colonne Gauche: Image IRM */}
          <motion.div variants={fadeUp} className="mri-viewer card">
            <div className="viewer-header">
              <h3>Image Source et Heatmap</h3>
              <div className="viewer-controls">
                <button className="viewer-btn active"><Eye size={16}/> Standard</button>
                <button className="viewer-btn"><Eye size={16}/> Heatmap IA</button>
              </div>
            </div>
            
            <div className="mri-image-container">
              {/* Espace prévu pour l'image IRM générée ou via API */}
              <div className="mock-mri-image">
                {result.hasAnomaly && (
                  <div className="mock-heatmap-overlay" title="Zone suspectée"></div>
                )}
                <span className="mock-mri-text">DICOM Viewer Placeholder<br/>Coupe Axiale T2</span>
              </div>
            </div>

            <div className="patient-summary">
              <div className="summary-item">
                <span className="label">ID Patient</span>
                <span className="value">{result.patientId}</span>
              </div>
              <div className="summary-item">
                <span className="label">Date d'Analyse</span>
                <span className="value">{result.date}</span>
              </div>
            </div>
          </motion.div>

          {/* Colonne Droite: Résultats de l'IA */}
          <motion.div variants={fadeUp} className="ai-report-container">
            <div className={`status-banner card ${result.hasAnomaly ? 'danger' : 'success'}`}>
              <div className="status-icon">
                {result.hasAnomaly ? <ShieldAlert size={36} /> : <ShieldCheck size={36} />}
              </div>
              <div className="status-info">
                <h2>{result.hasAnomaly ? 'Anomalie Détectée' : 'Aucune Anomalie'}</h2>
                <p>Classification assistée par Intelligence Artificielle</p>
              </div>
            </div>

            <div className="metrics-card card">
              <div className="metric-row">
                <div className="metric-label">Score de Confiance IA :</div>
                <div className="metric-value-container">
                  <span className={`confidence-value ${result.hasAnomaly ? 'text-danger' : 'text-success'}`}>
                    {result.confidence}%
                  </span>
                </div>
              </div>
              
              <div className="confidence-bar-bg">
                 <div 
                   className={`confidence-bar-fill ${result.hasAnomaly ? 'bg-danger' : 'bg-success'}`} 
                   style={{width: `${result.confidence}%`}}
                 ></div>
              </div>

              {result.hasAnomaly && (
                <div className="anomaly-details">
                  <h4>Classification Typologique :</h4>
                  <p className="anomaly-type">{result.type}</p>
                </div>
              )}
            </div>

            <div className="notes-card card">
              <h3>Notes de Synthèse (IA)</h3>
              <p className="ai-notes">{result.notes}</p>
              
              {userRole === 'medecin' && (
                <div className="doctor-validation">
                  <label htmlFor="doctor-notes">Conclusion du Praticien (Optionnel)</label>
                  <textarea id="doctor-notes" placeholder="Ajouter vos observations finales..."></textarea>
                  
                  <button className={`btn-large ${result.hasAnomaly ? 'btn-danger' : 'btn-success'}`} style={{width: '100%', marginTop: '1rem'}}>
                    Valider le Rapport
                  </button>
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
