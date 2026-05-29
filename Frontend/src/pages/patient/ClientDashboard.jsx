import React from 'react';
import ClientSidebar from '../../layouts/ClientSidebar';
import Header from '../../layouts/Header';
import { Search, Filter, ShieldCheck, Activity, Calendar, User, MessageSquare, CheckCircle2, Clock, Info } from 'lucide-react';
import { motion } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import '../../styles/dashboard.css';
import '../../styles/client-dashboard.css';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const ClientDashboard = () => {
  // Mock Data pour le patient
  const patientAnalyses = [
    { id: 'AN-8902', doctor: 'Dr. Dupont', date: '2023-11-20', status: 'En attente', result: 'Analyse en cours...' },
    { id: 'AN-8540', doctor: 'Dr. Dupont', date: '2023-08-15', status: 'Validé', result: 'Normal' },
    { id: 'AN-8112', doctor: 'Dr. Martin', date: '2022-12-10', status: 'Validé', result: 'Normal' }
  ];

  return (
    <div className="dashboard-layout">
      <ClientSidebar />
      
      <div className="dashboard-main">
        <Header />

        <motion.div 
          className="page-container"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <h1 style={{ fontSize: '1.8rem', color: 'var(--color-secondary)', marginBottom: '0.5rem' }}>Bonjour, Jean !</h1>
              <p style={{ color: 'var(--color-text-muted)' }}>Voici l'historique de vos examens et votre suivi médical.</p>
            </div>
            <button className="btn-primary" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <Calendar size={18} /> Prendre Rendez-vous
            </button>
          </div>

          <div className="dashboard-bento">
            {/* Colonne Principale (8/12) */}
            <div style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Tracker de Progression */}
              <motion.div variants={fadeUp} className="bento-card card" style={{ borderColor: 'var(--color-primary-faint)' }}>
                <div className="bento-card-header">
                  <h3><Activity size={18} /> Examen en cours (AN-8902)</h3>
                  <span className="badge badge-warning">En traitement</span>
                </div>
                
                <div className="progress-tracker">
                  <div className="progress-line"></div>
                  <div className="progress-line-fill" style={{ width: '50%' }}></div>
                  
                  <div className="progress-step completed">
                    <div className="step-circle"><CheckCircle2 size={16} /></div>
                    <span className="step-label">Upload Sécurisé</span>
                  </div>
                  <div className="progress-step completed">
                    <div className="step-circle"><CheckCircle2 size={16} /></div>
                    <span className="step-label">Analyse IA</span>
                  </div>
                  <div className="progress-step active">
                    <div className="step-circle"><Clock size={16} /></div>
                    <span className="step-label">Validation Médecin</span>
                  </div>
                  <div className="progress-step">
                    <div className="step-circle"><Info size={16} /></div>
                    <span className="step-label">Rapport Final</span>
                  </div>
                </div>

                <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: 'var(--color-primary-faint)', borderRadius: 'var(--radius-md)', display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                  <Info size={20} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} />
                  <p style={{ fontSize: '0.9rem', color: 'var(--color-secondary)', margin: 0, lineHeight: 1.5 }}>
                    Votre IRM est actuellement entre les mains du <strong>Dr. Dupont</strong> pour validation finale. 
                    Vous recevrez une notification dès que les résultats définitifs seront publiés ici.
                  </p>
                </div>
              </motion.div>

              {/* History Table */}
              <motion.div variants={fadeUp} className="history-section card" style={{ flex: 1 }}>
                <div className="card-header">
                  <h3>Vos Précédents Dossiers</h3>
                </div>
                
                <div className="table-wrapper">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>Référence</th>
                        <th>Médecin Référent</th>
                        <th>Date d'Examen</th>
                        <th>Statut</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patientAnalyses.map((item, index) => (
                        <tr key={index}>
                          <td className="font-medium">{item.id}</td>
                          <td>{item.doctor}</td>
                          <td>{item.date}</td>
                          <td>
                            <span className={`badge ${item.status === 'Validé' ? 'badge-success' : 'badge-warning'}`}>
                              {item.status}
                            </span>
                          </td>
                          <td>
                            {item.status === 'Validé' ? (
                              <div style={{ display: 'flex', gap: '1rem' }}>
                                <a href="#" className="link-action">Voir Compte Rendu</a>
                              </div>
                            ) : (
                              <span className="text-muted">Indisponible</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            </div>

            {/* Colonne Latérale (4/12) */}
            <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Profil Médical */}
              <motion.div variants={fadeUp} className="bento-card card">
                <div className="bento-card-header">
                  <h3><User size={18} /> Profil Médical Rapide</h3>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-bg-main)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Âge</span>
                    <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--color-secondary)' }}>42 ans</strong>
                  </div>
                  <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-bg-main)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Groupe Sang.</span>
                    <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--color-danger)' }}>O+</strong>
                  </div>
                  <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-bg-main)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Poids</span>
                    <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--color-secondary)' }}>78 kg</strong>
                  </div>
                  <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-bg-main)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>Taille</span>
                    <strong style={{ display: 'block', fontSize: '1.1rem', color: 'var(--color-secondary)' }}>182 cm</strong>
                  </div>
                </div>
              </motion.div>

              {/* Recommandations & Messagerie */}
              <motion.div variants={fadeUp} className="bento-card card message-widget" style={{ flex: 1 }}>
                <div className="bento-card-header">
                  <h3><MessageSquare size={18} /> Mots du Médecin</h3>
                </div>
                <div>
                  <div className="msg-row">
                    <div className="msg-avatar" style={{ backgroundColor: 'var(--color-primary-faint)' }}>Dr. D</div>
                    <div className="msg-content" style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <h4>Dr. Dupont</h4>
                        <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>Il y a 3 jours</span>
                      </div>
                      <p style={{ whiteSpace: 'normal', maxHeight: 'none' }}>
                        Bonjour Jean, les résultats de l'IRM de la semaine dernière sont parfaitement normaux. Aucune anomalie structurelle détectée. On se revoit pour le contrôle annuel !
                      </p>
                    </div>
                  </div>
                </div>
                <button className="btn-secondary" style={{ marginTop: 'auto', width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                  <MessageSquare size={16} /> Envoyer un message
                </button>
              </motion.div>

              {/* Prochain RDV (Agenda) */}
              <motion.div variants={fadeUp} className="bento-card card calendar-widget">
                <div className="bento-card-header">
                  <h3><Calendar size={18} /> Prochain Rendez-vous</h3>
                </div>
                <div className="day-row" style={{ border: 'none', padding: 0 }}>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div className="date-box">
                      <span>Déc</span>
                      <strong>12</strong>
                    </div>
                    <div>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Consultation de suivi</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Dr. Dupont - 14:30</p>
                    </div>
                  </div>
                </div>
              </motion.div>

            </div>
          </div>

        </motion.div>
      </div>
    </div>
  );
};

export default ClientDashboard;
