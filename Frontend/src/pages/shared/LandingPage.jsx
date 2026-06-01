import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  BrainCircuit, ShieldCheck, Zap, ArrowRight, 
  UploadCloud, ActivitySquare, FileCheck, Brain, Lock
} from 'lucide-react';
import Header from '../../layouts/Header';
import CursorGlow from '../../components/CursorGlow';
import ScrollToTop from '../../components/ScrollToTop';
import { motion } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import './LandingPage.css';

const fadeUp = {
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } }
};

const springUp = {
  hidden: { opacity: 0, y: 60, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: "spring", stiffness: 80, damping: 20, mass: 1 } 
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1
    }
  }
};

const floatAnimation = {
  y: [0, -20, 0],
  transition: {
    duration: 5,
    repeat: Infinity,
    ease: "easeInOut"
  }
};

const LandingPage = () => {
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const userRole = localStorage.getItem('userRole');

  return (
    <div className="landing-layout">
      {/* Orbes d'arrière-plan animées */}
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>

      <CursorGlow />
      <ScrollToTop />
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
              
              <motion.div variants={springUp} className="hero-actions">
                {!isAuthenticated ? (
                  <motion.button 
                    whileHover={{ scale: 1.05 }} 
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate('/login')} 
                    className="btn-primary btn-large"
                  >
                    Accéder à la plateforme <ArrowRight size={18} />
                  </motion.button>
                ) : userRole === 'patient' ? (
                  <motion.button 
                    whileHover={{ scale: 1.05 }} 
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate('/dashboard-client')} 
                    className="btn-primary btn-large"
                  >
                    Consulter mon dossier <ArrowRight size={18} />
                  </motion.button>
                ) : (
                  <motion.button 
                    whileHover={{ scale: 1.05 }} 
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate('/upload')} 
                    className="btn-primary btn-large"
                  >
                    Nouvelle Analyse IRM <ArrowRight size={18} />
                  </motion.button>
                )}
              </motion.div>
            </div>
            
            <motion.div variants={fadeUp} className="hero-image">
              <motion.div animate={floatAnimation}>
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
          </motion.div>
        </section>

        {/* HOW IT WORKS SECTION (Sticky Scroll) */}
        <section className="steps-section sticky-container">
          <div className="sticky-content">
            <motion.div 
              className="section-header sticky-header"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, margin: "-100px" }}
              variants={fadeUp}
            >
              <h2 className="section-title">Un flux de travail <br/>sans friction</h2>
              <p className="section-subtitle">Conçu pour s'intégrer naturellement dans votre pratique médicale quotidienne.</p>
            </motion.div>
          </div>
          
          <div className="scrollable-content">
            <motion.div 
              className="steps-list"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, margin: "-100px" }}
              variants={staggerContainer}
            >
              <motion.div variants={springUp} className="step-card-modern">
                <div className="step-number">01</div>
                <div className="step-icon-wrapper">
                  <UploadCloud size={32} />
                </div>
                <h3>Importation Sécurisée</h3>
                <p>Téléversez instantanément vos fichiers DICOM ou images IRM standards sur nos serveurs. L'anonymisation est traitée automatiquement.</p>
              </motion.div>
              
              <motion.div variants={springUp} className="step-card-modern">
                <div className="step-number">02</div>
                <div className="step-icon-wrapper">
                  <BrainCircuit size={32} />
                </div>
                <h3>Analyse Neurale</h3>
                <p>Notre modèle d'Intelligence Artificielle segmente et met en évidence les anomalies structurelles en moins de 3 secondes par coupe.</p>
              </motion.div>
              
              <motion.div variants={springUp} className="step-card-modern">
                <div className="step-number">03</div>
                <div className="step-icon-wrapper">
                  <FileCheck size={32} />
                </div>
                <h3>Rapport Clinique</h3>
                <p>Examinez la Heatmap générée et validez le pré-diagnostic. Générez ensuite un rapport PDF complet prêt à être intégré au DPI.</p>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* TECH SECTION (Bento Box) */}
        <section className="tech-section bento-section">
          <motion.div 
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, margin: "-100px" }}
            variants={fadeUp}
          >
            <h2 className="section-title">Technologie & Fiabilité</h2>
            <p className="section-subtitle">L'IA ne remplace pas le médecin, elle l'augmente.</p>
          </motion.div>
          
          <motion.div 
            className="bento-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, margin: "-100px" }}
            variants={staggerContainer}
          >
            <motion.div variants={springUp} className="bento-large">
              <Tilt tiltMaxAngleX={2} tiltMaxAngleY={2} glareEnable={true} glareMaxOpacity={0.05} scale={1.01} transitionSpeed={1000} className="bento-card">
                <div className="bento-content">
                  <ActivitySquare size={48} className="feature-icon" />
                  <div>
                    <h3>Précision Millimétrique</h3>
                    <p>Architectures Deep Learning (U-Net modifiés) entraînées spécifiquement sur la détection précoce de gliomes et méningiomes. Analyse structurelle à haute résolution pour soutenir votre expertise diagnostique avec une fiabilité maximale.</p>
                  </div>
                </div>
              </Tilt>
            </motion.div>

            <motion.div variants={springUp} className="bento-small">
              <Tilt tiltMaxAngleX={4} tiltMaxAngleY={4} glareEnable={true} glareMaxOpacity={0.05} scale={1.02} transitionSpeed={1000} className="bento-card">
                <div className="bento-content">
                  <Zap size={36} className="feature-icon" />
                  <h3>Inférence Temps Réel</h3>
                  <p>Infrastructure cloud optimisée permettant d'analyser des volumes d'IRM lourds sans surcharger vos équipements locaux.</p>
                </div>
              </Tilt>
            </motion.div>

            <motion.div variants={springUp} className="bento-small">
              <Tilt tiltMaxAngleX={4} tiltMaxAngleY={4} glareEnable={true} glareMaxOpacity={0.05} scale={1.02} transitionSpeed={1000} className="bento-card">
                <div className="bento-content">
                  <Lock size={36} className="feature-icon" />
                  <h3>Sécurité Stateless</h3>
                  <p>Vos données sont analysées en mémoire vive et jamais conservées, garantissant une stricte conformité RGPD/HIPAA.</p>
                </div>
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
            <h4>Accès Rapide</h4>
            <ul>
              <li><Link to="/login">Connexion</Link></li>
              <li><Link to="/register">Créer un compte</Link></li>
              <li><Link to="/dashboard">Espace Praticien</Link></li>
              <li><Link to="/dashboard-client">Espace Patient</Link></li>
            </ul>
          </div>
          
          <div className="footer-links">
            <h4>Navigation</h4>
            <ul>
              <li><Link to="/upload">Nouvelle Analyse IRM</Link></li>
              <li><Link to="/history">Historique & Dossiers</Link></li>
              <li><Link to="/settings">Paramètres du Compte</Link></li>
              <li><a href="mailto:support@neuroscan.ai">Contacter le Support</a></li>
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
