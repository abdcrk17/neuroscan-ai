import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BrainCircuit, ShieldCheck, Zap, ArrowRight, 
  UploadCloud, ActivitySquare, FileCheck, Brain, Lock
} from 'lucide-react';
import Header from '../components/Header';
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
          <div className="hero-background">
            <div className="glow-blob blue"></div>
            <div className="glow-blob cyan"></div>
          </div>
          
          <div className="hero-content">
            <div className="hero-badge animate-slide-up">
              <Zap size={16} /> Solution Clinique Next-Gen
            </div>
            
            <h1 className="hero-title animate-slide-up delay-1">
              Assistez votre diagnostic avec la puissance de <br/>
              <span className="text-gradient">l'Intelligence Artificielle</span>
            </h1>
            
            <p className="hero-subtitle animate-slide-up delay-2">
              Neuroscan AI offre aux professionnels de santé une détection ultra-rapide et précise des anomalies cérébrales, permettant un triage optimisé et un gain de temps précieux.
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
        </section>

        {/* HOW IT WORKS SECTION */}
        <section className="steps-section">
          <div className="section-header animate-slide-up">
            <h2 className="section-title">Un processus clinique optimisé</h2>
            <p className="section-subtitle">Conçu pour s'intégrer parfaitement dans votre flux de travail radiologique, sans complexité technique.</p>
          </div>
          
          <div className="steps-grid">
            <div className="step-card animate-slide-up delay-1">
              <div className="step-number">1</div>
              <UploadCloud size={40} className="step-icon" />
              <h3>Importation Sécurisée</h3>
              <p>Téléversez les fichiers DICOM ou images IRM standards sur nos serveurs certifiés données de santé. Le processus est crypté de bout en bout.</p>
            </div>
            
            <div className="step-card animate-slide-up delay-2">
              <div className="step-number">2</div>
              <ActivitySquare size={40} className="step-icon" />
              <h3>Inférence Neuronale</h3>
              <p>Notre modèle d'Intelligence Artificielle exclusif scanne chaque coupe de l'IRM à la recherche de tissus suspects en quelques secondes.</p>
            </div>
            
            <div className="step-card animate-slide-up delay-3">
              <div className="step-number">3</div>
              <FileCheck size={40} className="step-icon" />
              <h3>Rapport & Validation</h3>
              <p>Consultez la "Heatmap" générée par l'IA soulignant les anomalies. Le médecin garde le contrôle absolu pour valider le rapport final.</p>
            </div>
          </div>
        </section>

        {/* DARK MODE SECTION - AI TECHNOLOGY */}
        <section className="dark-section">
          <div className="section-header animate-slide-up">
            <h2 className="section-title">La Technologie derrière Neuroscan</h2>
            <p className="section-subtitle">Notre modèle de vision par ordinateur est entraîné sur des dizaines de milliers d'images cliniques annotées.</p>
          </div>
          
          <div className="features-grid">
            <div className="glass-card animate-slide-up delay-1">
              <div className="glass-icon-wrapper">
                <BrainCircuit size={28} />
              </div>
              <h3>Réseaux de Neurones Convolutifs (CNN)</h3>
              <p>
                Utilisation d'architectures Deep Learning de pointe (type ResNet/U-Net) pour une segmentation spatiale d'une précision millimétrique des gliomes et méningiomes.
              </p>
            </div>

            <div className="glass-card animate-slide-up delay-2">
              <div className="glass-icon-wrapper">
                <ShieldCheck size={28} />
              </div>
              <h3>Haut Niveau de Confiance</h3>
              <p>
                L'algorithme ne se contente pas de trouver des tumeurs, il fournit un pourcentage de confiance pour chaque prédiction, permettant au médecin de prioriser son attention.
              </p>
            </div>

            <div className="glass-card animate-slide-up delay-3">
              <div className="glass-icon-wrapper">
                <Lock size={28} />
              </div>
              <h3>Conformité Médicale stricte</h3>
              <p>
                Zéro conservation des données non anonymisées. L'IA fonctionne comme un simple relais de calcul ("Stateless"), garantissant la conformité HIPAA et RGPD.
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
            <p>Intelligence artificielle pour la radiologie moderne. Un outil d'aide à la décision conçu par des experts.</p>
          </div>
          
          <div className="footer-links">
            <h4>Plateforme</h4>
            <ul>
              <li><a href="#">Comment ça marche</a></li>
              <li><a href="#">Technologies</a></li>
              <li><a href="#">Espace Médecin</a></li>
              <li><a href="#">Espace Patient</a></li>
            </ul>
          </div>
          
          <div className="footer-links">
            <h4>Légal & Sécurité</h4>
            <ul>
              <li><a href="#">Politique de confidentialité</a></li>
              <li><a href="#">Conditions d'utilisation</a></li>
              <li><a href="#">Conformité RGPD</a></li>
              <li><a href="#">Mentions légales</a></li>
            </ul>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Neuroscan AI. Tous droits réservés. Ce logiciel est un outil d'assistance et ne remplace pas l'avis d'un professionnel de santé qualifié.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
