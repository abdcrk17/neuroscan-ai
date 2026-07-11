import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  BrainCircuit, ShieldCheck, Zap, ArrowRight, 
  UploadCloud, ActivitySquare, FileCheck, Brain, Lock
} from 'lucide-react';
import Header from '../../layouts/Header';
import CursorGlow from '../../components/CursorGlow';
import ScrollToTop from '../../components/ScrollToTop';
import { motion, AnimatePresence } from 'framer-motion';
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

const tumorClasses = [
  { 
    name: "Gliome", 
    desc: "Tumeur gliale infiltrante", 
    fullDesc: "Le gliome est une tumeur primaire du système nerveux central, issue des cellules gliales. Il est souvent infiltrant et se développe rapidement. Notre IA segmente précisément ses contours complexes pour un suivi optimal.",
    color: "#ef4444",
    image: "/glioma_illu_1783734422938.png"
  },
  { 
    name: "Méningiome", 
    desc: "Tumeur des enveloppes", 
    fullDesc: "Le méningiome se développe à partir des méninges (les membranes qui enveloppent le cerveau). La majorité de ces tumeurs sont bénignes et ont une croissance lente, mais peuvent causer des compressions.",
    color: "#f97316",
    image: "/meningioma_illu_1783734430868.png"
  },
  { 
    name: "Tumeur Hypophysaire", 
    desc: "Adénome pituitaire", 
    fullDesc: "Développée au niveau de la glande hypophyse, cette tumeur (souvent bénigne) peut dérégler la production hormonale et causer des troubles visuels en comprimant le chiasma optique.",
    color: "#8b5cf6",
    image: "/pituitary_illu_1783734437939.png"
  },
  { 
    name: "Sain (Normal)", 
    desc: "Absence d'anomalie", 
    fullDesc: "Notre système agit comme un outil de double vérification extrêmement fiable, confirmant l'absence de lésions, de masses ou de malformations détectables dans la région cérébrale.",
    color: "#10b981",
    image: "/normal_illu_1783734446183.png"
  },
  { 
    name: "Oligodendrogliome", 
    desc: "Tumeur des oligodendrocytes", 
    fullDesc: "C'est une tumeur primitive infiltrante qui naît des cellules produisant la myéline. Elle se développe le plus souvent dans les lobes frontaux ou temporaux et est très épileptogène.",
    color: "#f59e0b",
    image: "/oligo_illu_1783734453206.png"
  },
  { 
    name: "Épendymome", 
    desc: "Tumeur des ventricules", 
    fullDesc: "Se développant dans le revêtement des ventricules cérébraux, cette tumeur peut bloquer la circulation du fluide cérébro-spinal, entraînant potentiellement une hydrocéphalie.",
    color: "#06b6d4",
    image: "/ependymoma_illu_1783734459916.png"
  },
  { 
    name: "Schwannome", 
    desc: "Tumeur des nerfs crâniens", 
    fullDesc: "Tumeur bénigne touchant les cellules de Schwann, souvent située sur le nerf vestibulaire (neurinome de l'acoustique), pouvant engendrer surdité ou troubles de l'équilibre.",
    color: "#ec4899",
    image: "/schwannoma_illu_1783734467969.png"
  },
  { 
    name: "Neurocytome", 
    desc: "Tumeur intraventriculaire", 
    fullDesc: "Une tumeur rare et généralement bénigne qui se forme le plus souvent dans les ventricules latéraux, touchant généralement de jeunes adultes et pouvant causer une pression intracrânienne.",
    color: "#6366f1",
    image: "/neurocytoma_illu_1783734475363.png"
  },
  { 
    name: "Abcès Cérébral", 
    desc: "Infection focale (Pus)", 
    fullDesc: "Lésion non tumorale mais grave, formée d'une accumulation de pus encapsulée suite à une infection. Notre IA différencie cet effet de masse des véritables néoplasies.",
    color: "#eab308",
    image: "/abscess_illu_1783734482347.png"
  },
  { 
    name: "Kyste", 
    desc: "Poche liquidienne bénigne", 
    fullDesc: "Poche de liquide (ex: arachnoïdien ou colloïde) pouvant exercer une pression mécanique sur le cerveau. Le système la localise et estime son volume avec précision.",
    color: "#14b8a6",
    image: "/cyst_illu_1783734489082.png"
  }
];

const LandingPage = () => {
  const navigate = useNavigate();
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const userRole = localStorage.getItem('userRole');
  
  const [selectedTumor, setSelectedTumor] = useState(null);
  const scrollRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  
  // Custom manual + auto drag logic
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  useEffect(() => {
    const scrollElement = scrollRef.current;
    if (!scrollElement) return;

    let animationId;
    const scroll = () => {
      if (!isHovered && !isDragging) {
        scrollElement.scrollLeft += 1.5;
        if (scrollElement.scrollLeft >= scrollElement.scrollWidth / 2) {
          scrollElement.scrollLeft = 0;
        }
      }
      animationId = requestAnimationFrame(scroll);
    };
    animationId = requestAnimationFrame(scroll);

    return () => cancelAnimationFrame(animationId);
  }, [isHovered, isDragging]);

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeft(scrollRef.current.scrollLeft);
  };
  
  const handleMouseLeave = () => {
    setIsDragging(false);
    setIsHovered(false);
  };
  
  const handleMouseUp = () => {
    setIsDragging(false);
  };
  
  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 2;
    scrollRef.current.scrollLeft = scrollLeft - walk;
  };

  return (
    <div className="landing-layout">
      {/* Orbes d'arrière-plan animées */}
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>

      <AnimatePresence>
        {selectedTumor && (
          <motion.div 
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedTumor(null)}
          >
            <motion.div 
              className="modal-content"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              style={{ '--modal-color': selectedTumor.color }}
            >
              <button className="modal-close" onClick={() => setSelectedTumor(null)}>✕</button>
              <div className="modal-image-container">
                <img src={selectedTumor.image} alt={selectedTumor.name} />
                <div className="modal-gradient-overlay"></div>
              </div>
              <div className="modal-body">
                <div className="modal-badge" style={{ backgroundColor: `${selectedTumor.color}20`, color: selectedTumor.color }}>
                  <span className="modal-dot" style={{ backgroundColor: selectedTumor.color }}></span>
                  Détection IA Confirmée
                </div>
                <h2>{selectedTumor.name}</h2>
                <p className="modal-subtitle">{selectedTumor.desc}</p>
                <div className="modal-divider"></div>
                <p className="modal-full-desc">{selectedTumor.fullDesc}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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

        {/* TUMORS MARQUEE SECTION */}
        <section className="tumors-marquee-section">
          <motion.div 
            className="tumors-marquee-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: false, margin: "-50px" }}
            variants={fadeUp}
          >
            <h2>10 Pathologies Détectées</h2>
            <p>Notre intelligence artificielle est entraînée pour identifier et segmenter précisément un large spectre d'anomalies.</p>
          </motion.div>
          
          <div 
            className={`marquee-wrapper ${isDragging ? 'dragging' : ''}`}
            ref={scrollRef}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={handleMouseLeave}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
          >
            <div className="marquee-content manual-scroll">
              {/* Premier set */}
              {tumorClasses.map((tumor, index) => (
                <div 
                  key={`t1-${index}`} 
                  className="tumor-card interactive-card"
                  style={{ '--card-color': tumor.color }}
                  onClick={() => {
                    if (!isDragging) setSelectedTumor(tumor);
                  }}
                >
                  <div className="tumor-name">
                    <span className="tumor-dot"></span>
                    {tumor.name}
                  </div>
                  <div className="tumor-desc">{tumor.desc}</div>
                </div>
              ))}
              {/* Deuxième set pour le défilement infini */}
              {tumorClasses.map((tumor, index) => (
                <div 
                  key={`t2-${index}`} 
                  className="tumor-card interactive-card"
                  style={{ '--card-color': tumor.color }}
                  onClick={() => {
                    if (!isDragging) setSelectedTumor(tumor);
                  }}
                >
                  <div className="tumor-name">
                    <span className="tumor-dot"></span>
                    {tumor.name}
                  </div>
                  <div className="tumor-desc">{tumor.desc}</div>
                </div>
              ))}
            </div>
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
              <motion.div whileHover={{ y: -8 }} transition={{ type: "spring", stiffness: 300 }} className="bento-card">
                <div className="bento-content">
                  <ActivitySquare size={48} className="feature-icon" />
                  <div>
                    <h3>Précision Millimétrique</h3>
                    <p>Architectures Deep Learning (U-Net modifiés) entraînées spécifiquement sur la détection précoce de gliomes et méningiomes. Analyse structurelle à haute résolution pour soutenir votre expertise diagnostique avec une fiabilité maximale.</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            <motion.div variants={springUp} className="bento-small">
              <motion.div whileHover={{ y: -8 }} transition={{ type: "spring", stiffness: 300 }} className="bento-card">
                <div className="bento-content">
                  <Zap size={36} className="feature-icon" />
                  <h3>Inférence Temps Réel</h3>
                  <p>Infrastructure cloud optimisée permettant d'analyser des volumes d'IRM lourds sans surcharger vos équipements locaux.</p>
                </div>
              </motion.div>
            </motion.div>

            <motion.div variants={springUp} className="bento-small">
              <motion.div whileHover={{ y: -8 }} transition={{ type: "spring", stiffness: 300 }} className="bento-card">
                <div className="bento-content">
                  <Lock size={36} className="feature-icon" />
                  <h3>Sécurité Stateless</h3>
                  <p>Vos données sont analysées en mémoire vive et jamais conservées, garantissant une stricte conformité RGPD/HIPAA.</p>
                </div>
              </motion.div>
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
