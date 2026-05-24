import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BrainCircuit, ShieldCheck, Zap, ArrowRight, 
  UploadCloud, ActivitySquare, FileCheck, Brain, Lock
} from 'lucide-react';
import Header from '../../layouts/Header';
import './LandingPage.css';

const LandingPage = () => {
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const userRole = localStorage.getItem('userRole');

  return (
    <div className="landing-layout">
      <Header />
      
      <main className="landing-main">
        {/* HERO SECTION */}
        <section className="hero-section">
          <div className="hero-content">
            <div className="hero-text">
              <div className="hero-badge animate-slide-up">
                <ShieldCheck size={16} /> Conformité Médicale Certifiée
              </div>
              
              <h1 className="hero-title animate-slide-up delay-1">
                La clarté diagnostique, <br/>
                propulsée par <span className="text-gradient">Neuroscan AI</span>
              </h1>
              
              <p className="hero-subtitle animate-slide-up delay-2">
                Une solution de vision par ordinateur conçue pour les radiologues. 
                Réduisez le temps d'analyse de vos IRM avec une précision algorithmique de pointe, 
                le tout dans un environnement cloud hautement sécurisé.
              </p>
              
              <div className="hero-actions animate-slide-up delay-3">
                {!isAuthenticated ? (
                  <button onClick={() => navigate('/login')} className="btn-primary btn-large">
                    Accéder à la plateforme <ArrowRight size={18} />
                  </button>
                ) : userRole === 'patient' ? (
                  <button onClick={() => navigate('/dashboard-client')} className="btn-primary btn-large">
                    Consulter mon dossier <ArrowRight size={18} />
                  </button>
                ) : (
                  <button onClick={() => navigate('/upload')} className="btn-primary btn-large">
                    Nouvelle Analyse IRM <ArrowRight size={18} />
                  </button>
                )}
              </div>
            </div>
            
            <div className="hero-image animate-slide-up delay-3">
              <img src="/hero-dashboard.png" alt="Neuroscan AI Dashboard Interface" />
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section className="steps-section">
          <div className="section-header animate-slide-up">
            <h2 className="section-title">Un flux de travail sans friction</h2>
            <p className="section-subtitle">Conçu pour s'intégrer naturellement dans votre pratique médicale quotidienne.</p>
          </div>
          
          <div className="steps-grid">
            <div className="step-card animate-slide-up delay-1">
              <div className="step-icon-wrapper">
                <UploadCloud size={28} />
              </div>
              <h3>1. Importation Sécurisée</h3>
              <p>Téléversez instantanément vos fichiers DICOM ou images IRM standards sur nos serveurs. L'anonymisation est traitée automatiquement.</p>
            </div>
            
            <div className="step-card animate-slide-up delay-2">
              <div className="step-icon-wrapper">
                <BrainCircuit size={28} />
              </div>
              <h3>2. Analyse Neurale</h3>
              <p>Notre modèle d'Intelligence Artificielle segmente et met en évidence les anomalies structurelles en moins de 3 secondes par coupe.</p>
            </div>
            
            <div className="step-card animate-slide-up delay-3">
              <div className="step-icon-wrapper">
                <FileCheck size={28} />
              </div>
              <h3>3. Rapport Clinique</h3>
              <p>Examinez la Heatmap générée et validez le pré-diagnostic. Générez ensuite un rapport PDF complet prêt à être intégré au DPI.</p>
            </div>
          </div>
        </section>

        {/* TECH SECTION (LIGHT) */}
        <section className="tech-section">
          <div className="section-header animate-slide-up">
            <h2 className="section-title">Technologie & Fiabilité</h2>
            <p className="section-subtitle">L'IA ne remplace pas le médecin, elle l'augmente.</p>
          </div>
          
          <div className="features-grid">
            <div className="feature-card animate-slide-up delay-1">
              <ActivitySquare size={32} className="feature-icon" />
              <h3>Précision Millimétrique</h3>
              <p>
                Architectures Deep Learning (U-Net modifiés) entraînées spécifiquement sur la détection précoce de gliomes et méningiomes.
              </p>
            </div>

            <div className="feature-card animate-slide-up delay-2">
              <Zap size={32} className="feature-icon" />
              <h3>Inférence Temps Réel</h3>
              <p>
                Infrastructure cloud optimisée permettant d'analyser des volumes d'IRM lourds sans surcharger vos équipements locaux.
              </p>
            </div>

            <div className="feature-card animate-slide-up delay-3">
              <Lock size={32} className="feature-icon" />
              <h3>Sécurité & Confidentialité</h3>
              <p>
                Architecture Stateless : vos données sont analysées en mémoire vive et jamais conservées, garantissant une stricte conformité.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="brand-logo">
              <Brain size={24} color="var(--color-primary)" />
              <span className="brand-text">Neuroscan AI</span>
            </div>
            <p>Le standard moderne de l'imagerie médicale assistée par intelligence artificielle.</p>
          </div>
          
          <div className="footer-links">
            <h4>Produit</h4>
            <ul>
              <li><a href="#">Solutions Cliniques</a></li>
              <li><a href="#">Recherche & IA</a></li>
              <li><a href="#">Espace Praticien</a></li>
              <li><a href="#">Portail Patient</a></li>
            </ul>
          </div>
          
          <div className="footer-links">
            <h4>Sécurité & Légal</h4>
            <ul>
              <li><a href="#">Conformité RGPD / HIPAA</a></li>
              <li><a href="#">Politique de Confidentialité</a></li>
              <li><a href="#">Conditions Générales</a></li>
              <li><a href="#">Contact Support</a></li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Neuroscan AI. Dispositif d'aide au diagnostic réglementé. Ne se substitue pas à l'expertise médicale.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
