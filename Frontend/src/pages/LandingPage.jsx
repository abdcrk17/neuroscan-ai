import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BrainCircuit, ShieldCheck, Zap } from 'lucide-react';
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
        <section className="hero-section">
          <div className="hero-content animate-fade-in">
            <h1 className="hero-title">
              Assistance au Diagnostic IRM par <span className="text-gradient">Intelligence Artificielle</span>
            </h1>
            <p className="hero-subtitle">
              Une solution de pointe pour la détection précoce et précise des tumeurs cérébrales. Conçu par et pour les professionnels de santé, cet outil sécurisé optimise votre flux de travail clinique.
            </p>
            <div className="hero-actions">
              {!isAuthenticated ? (
                <button onClick={() => navigate('/login')} className="btn-primary btn-large">
                  Accéder à la plateforme
                </button>
              ) : userRole === 'patient' ? (
                <button onClick={() => navigate('/dashboard-client')} className="btn-primary btn-large">
                  Consulter mon dossier
                </button>
              ) : (
                <button onClick={() => navigate('/upload')} className="btn-primary btn-large">
                  Nouvelle Analyse IRM
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="features-section">
          <div className="page-container">
            <div className="features-grid">
              
              <div className="feature-card">
                <div className="feature-icon-wrapper">
                  <BrainCircuit size={32} color="var(--color-primary)" />
                </div>
                <h3>Analyse Neuronale Précise</h3>
                <p>
                  Modèle d'IA entraîné sur des milliers d'IRM labellisées pour identifier la présence et la localisation de tissus anormaux avec une haute confiance.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon-wrapper">
                  <Zap size={32} color="var(--color-primary)" />
                </div>
                <h3>Résultats Instantanés</h3>
                <p>
                  Réduisez le temps de triage grâce à une inférence en temps réel. Mettez en surbrillance les zones suspectes en quelques secondes.
                </p>
              </div>

              <div className="feature-card">
                <div className="feature-icon-wrapper">
                  <ShieldCheck size={32} color="var(--color-primary)" />
                </div>
                <h3>Sécurité et Confidentialité</h3>
                <p>
                  Les données de vos patients sont traitées de manière anonymisée. Conforme aux standards médicaux, l'IA agit comme un outil d'assistance, le médecin garde le dernier mot.
                </p>
              </div>

            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
