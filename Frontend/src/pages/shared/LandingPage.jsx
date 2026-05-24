import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BrainCircuit, ShieldCheck, Zap, ArrowRight, 
  UploadCloud, ActivitySquare, FileCheck, Brain, Lock
} from 'lucide-react';
import Header from '../../layouts/Header';
import CursorGlow from '../../components/CursorGlow';
import { motion } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import './LandingPage.css';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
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

const LandingPage = () => {
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const userRole = localStorage.getItem('userRole');

  return (
    <div className="landing-layout">
      <CursorGlow />
      <Header />
      
      <main className="landing-main">
        {/* HERO SECTION */}
        <section className="hero-section">
          <motion.div 
            className="hero-content"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <div className="hero-text">
              <motion.div variants={fadeUp} className="hero-badge">
                <ShieldCheck size={16} /> Conformité Médicale Certifiée
              </motion.div>
              
              <motion.h1 variants={fadeUp} className="hero-title">
                La clarté diagnostique, <br/>
                propulsée par <span className="text-gradient">Neuroscan AI</span>
              </motion.h1>
              
              <motion.p variants={fadeUp} className="hero-subtitle">
                Une solution de vision par ordinateur conçue pour les radiologues. 
                Réduisez le temps d'analyse de vos IRM avec une précision algorithmique de pointe, 
                le tout dans un environnement cloud hautement sécurisé.
              </motion.p>
              
              <motion.div variants={fadeUp} className="hero-actions">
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
              </motion.div>
            </div>
            
            <motion.div variants={fadeUp} className="hero-image">
              <Tilt tiltMaxAngleX={8} tiltMaxAngleY={8} glareEnable={true} glareMaxOpacity={0.2} glarePosition="all" scale={1.03} transitionSpeed={2000}>
                <div style={{ position: 'relative' }}>
                  <img src="/minimal-brain.png" alt="Neuroscan AI Minimal Brain" style={{ mixBlendMode: 'multiply', width: '100%', display: 'block' }} />
                  <div style={{ 
                    position: 'absolute', 
                    top: '30px', 
                    left: '30px', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '12px'
                  }}>
                    <Brain size={32} color="var(--color-primary)" />
                    <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'var(--color-primary)', letterSpacing: '-0.03em' }}>
                      Neuroscan AI
                    </span>
                  </div>
                </div>
              </Tilt>
            </motion.div>
          </motion.div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section className="steps-section">
          <motion.div 
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeUp}
          >
            <h2 className="section-title">Un flux de travail sans friction</h2>
            <p className="section-subtitle">Conçu pour s'intégrer naturellement dans votre pratique médicale quotidienne.</p>
          </motion.div>
          
          <motion.div 
            className="steps-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeUp} style={{ height: '100%' }}>
              <Tilt tiltMaxAngleX={5} tiltMaxAngleY={5} glareEnable={true} glareMaxOpacity={0.1} scale={1.02} transitionSpeed={1500} className="step-card" style={{ height: '100%' }}>
                <div className="step-icon-wrapper">
                  <UploadCloud size={28} />
                </div>
                <h3>1. Importation Sécurisée</h3>
                <p>Téléversez instantanément vos fichiers DICOM ou images IRM standards sur nos serveurs. L'anonymisation est traitée automatiquement.</p>
              </Tilt>
            </motion.div>
            
            <motion.div variants={fadeUp} style={{ height: '100%' }}>
              <Tilt tiltMaxAngleX={5} tiltMaxAngleY={5} glareEnable={true} glareMaxOpacity={0.1} scale={1.02} transitionSpeed={1500} className="step-card" style={{ height: '100%' }}>
                <div className="step-icon-wrapper">
                  <BrainCircuit size={28} />
                </div>
                <h3>2. Analyse Neurale</h3>
                <p>Notre modèle d'Intelligence Artificielle segmente et met en évidence les anomalies structurelles en moins de 3 secondes par coupe.</p>
              </Tilt>
            </motion.div>
            
            <motion.div variants={fadeUp} style={{ height: '100%' }}>
              <Tilt tiltMaxAngleX={5} tiltMaxAngleY={5} glareEnable={true} glareMaxOpacity={0.1} scale={1.02} transitionSpeed={1500} className="step-card" style={{ height: '100%' }}>
                <div className="step-icon-wrapper">
                  <FileCheck size={28} />
                </div>
                <h3>3. Rapport Clinique</h3>
                <p>Examinez la Heatmap générée et validez le pré-diagnostic. Générez ensuite un rapport PDF complet prêt à être intégré au DPI.</p>
              </Tilt>
            </motion.div>
          </motion.div>
        </section>

        {/* TECH SECTION */}
        <section className="tech-section">
          <motion.div 
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeUp}
          >
            <h2 className="section-title">Technologie & Fiabilité</h2>
            <p className="section-subtitle">L'IA ne remplace pas le médecin, elle l'augmente.</p>
          </motion.div>
          
          <motion.div 
            className="features-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeUp}>
              <Tilt tiltMaxAngleX={3} tiltMaxAngleY={3} glareEnable={true} glareMaxOpacity={0.05} scale={1.01} transitionSpeed={1500} className="feature-card">
                <ActivitySquare size={32} className="feature-icon" />
                <h3>Précision Millimétrique</h3>
                <p>Architectures Deep Learning (U-Net modifiés) entraînées spécifiquement sur la détection précoce de gliomes et méningiomes.</p>
              </Tilt>
            </motion.div>

            <motion.div variants={fadeUp}>
              <Tilt tiltMaxAngleX={3} tiltMaxAngleY={3} glareEnable={true} glareMaxOpacity={0.05} scale={1.01} transitionSpeed={1500} className="feature-card">
                <Zap size={32} className="feature-icon" />
                <h3>Inférence Temps Réel</h3>
                <p>Infrastructure cloud optimisée permettant d'analyser des volumes d'IRM lourds sans surcharger vos équipements locaux.</p>
              </Tilt>
            </motion.div>

            <motion.div variants={fadeUp}>
              <Tilt tiltMaxAngleX={3} tiltMaxAngleY={3} glareEnable={true} glareMaxOpacity={0.05} scale={1.01} transitionSpeed={1500} className="feature-card">
                <Lock size={32} className="feature-icon" />
                <h3>Sécurité & Confidentialité</h3>
                <p>Architecture Stateless : vos données sont analysées en mémoire vive et jamais conservées, garantissant une stricte conformité.</p>
              </Tilt>
            </motion.div>
          </motion.div>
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
