import React from 'react';
import ClientSidebar from '../../layouts/ClientSidebar';
import Header from '../../layouts/Header';
import { Search, Filter, ShieldCheck, Activity, Calendar, User, MessageSquare, CheckCircle2, Clock, Info, ChevronRight, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import '../../styles/dashboard.css';
import '../../styles/client-dashboard.css';

const fadeUp = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08
    }
  }
};

const ClientDashboard = () => {
  // Mock Data pour le patient
  const patientAnalyses = [
    { id: 'AN-8902', doctor: 'Dr. Dupont', date: 'Aujourd\'hui, 10:42', status: 'En attente', result: 'Analyse en cours...' },
    { id: 'AN-8540', doctor: 'Dr. Dupont', date: '15 Août 2023', status: 'Validé', result: 'Normal' },
    { id: 'AN-8112', doctor: 'Dr. Martin', date: '10 Déc 2022', status: 'Validé', result: 'Normal' }
  ];

  return (
    <div className="dashboard-layout">
      <ClientSidebar />
      
      <div className="dashboard-main" style={{ backgroundColor: '#f8fafc' }}>
        <Header />

        <motion.div 
          className="page-container"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          style={{ maxWidth: '1400px', margin: '0 auto', padding: '2rem 2.5rem' }}
        >
          
          {/* Header Area */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' }}>Mardi 24 Novembre 2026</p>
              <h1 style={{ fontSize: '2rem', color: 'var(--color-secondary)', fontWeight: 800, letterSpacing: '-0.02em' }}>Bonjour, Jean</h1>
            </div>
            <button className="btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Calendar size={16} /> Prendre Rendez-vous
            </button>
          </div>

          <div className="dashboard-bento">
            {/* Main Content Column */}
            <div style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Tracker de Progression */}
              <motion.div variants={fadeUp} className="saas-card" style={{ borderTop: '4px solid var(--color-primary)' }}>
                <div className="saas-card-header">
                  <h3><Activity size={18} color="var(--color-primary)" /> Examen en cours (AN-8902)</h3>
                  <span className="status-dot warning">En traitement</span>
                </div>
                
                <div className="progress-tracker" style={{ margin: '1.5rem 0' }}>
                  <div className="progress-line" style={{ top: '20px' }}></div>
                  <div className="progress-line-fill" style={{ width: '50%', top: '20px', backgroundColor: 'var(--color-primary)' }}></div>
                  
                  <div className="progress-step completed">
                    <div className="step-circle" style={{ backgroundColor: 'var(--color-primary)', color: 'white', borderColor: 'var(--color-primary)' }}><CheckCircle2 size={16} /></div>
                    <span className="step-label" style={{ fontWeight: 600 }}>Upload Sécurisé</span>
                  </div>
                  <div className="progress-step completed">
                    <div className="step-circle" style={{ backgroundColor: 'var(--color-primary)', color: 'white', borderColor: 'var(--color-primary)' }}><CheckCircle2 size={16} /></div>
                    <span className="step-label" style={{ fontWeight: 600 }}>Analyse IA</span>
                  </div>
                  <div className="progress-step active">
                    <div className="step-circle" style={{ backgroundColor: 'white', color: 'var(--color-primary)', borderColor: 'var(--color-primary)', borderWidth: '3px' }}><Clock size={16} /></div>
                    <span className="step-label" style={{ fontWeight: 700, color: 'var(--color-primary)' }}>Validation Médecin</span>
                  </div>
                  <div className="progress-step">
                    <div className="step-circle" style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-border)', borderColor: 'var(--color-border)' }}><Info size={16} /></div>
                    <span className="step-label" style={{ color: 'var(--color-text-muted)' }}>Rapport Final</span>
                  </div>
                </div>

                <div className="alert-item" style={{ borderLeftColor: 'var(--color-primary)', backgroundColor: 'var(--color-primary-faint)', marginTop: '1rem', borderRadius: 'var(--radius-sm)' }}>
                  <div className="alert-info">
                    <h4 style={{ color: 'var(--color-secondary)' }}><Info size={16} color="var(--color-primary)" /> Suivi Clinique</h4>
                    <p style={{ color: 'var(--color-secondary)', marginTop: '0.25rem', lineHeight: 1.5 }}>
                      Votre IRM est actuellement entre les mains du <strong>Dr. Dupont</strong> pour validation finale. 
                      Vous recevrez une notification dès que les résultats définitifs seront publiés.
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* History Table */}
              <motion.div variants={fadeUp} className="saas-card" style={{ flex: 1, padding: 0, overflow: 'hidden' }}>
                <div className="saas-card-header" style={{ padding: '1.5rem 1.5rem 0' }}>
                  <h3>Vos Précédents Dossiers</h3>
                </div>
                
                <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0, marginTop: '1rem' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Référence</th>
                        <th>Médecin Référent</th>
                        <th>Date d'Examen</th>
                        <th>Statut</th>
                        <th style={{ textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patientAnalyses.map((item, index) => (
                        <tr key={index}>
                          <td style={{ fontFamily: 'monospace', color: 'var(--color-text-muted)', fontWeight: 600 }}>{item.id}</td>
                          <td>
                            <div className="patient-cell">
                              <div className="patient-avatar" style={{ width: '28px', height: '28px', fontSize: '0.7rem' }}>
                                {item.doctor.split(' ')[1].charAt(0)}
                              </div>
                              <span style={{ fontWeight: 500, color: 'var(--color-secondary)' }}>{item.doctor}</span>
                            </div>
                          </td>
                          <td style={{ fontSize: '0.85rem' }}>{item.date}</td>
                          <td>
                            <span className={`status-dot ${item.status === 'Validé' ? 'success' : 'warning'}`}>
                              {item.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {item.status === 'Validé' ? (
                              <button className="btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                                <Download size={14} /> Rapport
                              </button>
                            ) : (
                              <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Indisponible</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            </div>

            {/* Right Action Center */}
            <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Profil Médical (KPI style) */}
              <motion.div variants={fadeUp} className="saas-card">
                <div className="saas-card-header">
                  <h3><User size={18} /> Profil Médical</h3>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', padding: '1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>Âge</span>
                    <strong style={{ fontSize: '1.4rem', color: 'var(--color-secondary)' }}>42 <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 'normal' }}>ans</span></strong>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', padding: '1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>Groupe Sang.</span>
                    <strong style={{ fontSize: '1.4rem', color: 'var(--color-danger)' }}>O+</strong>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', padding: '1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>Poids</span>
                    <strong style={{ fontSize: '1.4rem', color: 'var(--color-secondary)' }}>78 <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 'normal' }}>kg</span></strong>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', padding: '1rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>Taille</span>
                    <strong style={{ fontSize: '1.4rem', color: 'var(--color-secondary)' }}>182 <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 'normal' }}>cm</span></strong>
                  </div>
                </div>
              </motion.div>

              {/* Prochain RDV (Timeline) */}
              <motion.div variants={fadeUp} className="saas-card">
                <div className="saas-card-header">
                  <h3><Calendar size={18} /> Prochain Rendez-vous</h3>
                </div>
                <div className="timeline">
                  <div className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-time">12 Décembre 2026 - 14:30</div>
                    <div className="timeline-content">
                      <h4>Consultation de suivi</h4>
                      <p>Dr. Dupont - Service Neurologie (Bureau 12)</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Recommandations & Messagerie */}
              <motion.div variants={fadeUp} className="saas-card" style={{ flex: 1 }}>
                <div className="saas-card-header">
                  <h3><MessageSquare size={18} /> Mots du Médecin</h3>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <div className="alert-item" style={{ borderLeftColor: 'transparent', backgroundColor: 'var(--color-bg-main)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                    <div className="alert-info" style={{ width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <div className="patient-cell">
                          <div className="patient-avatar" style={{ width: '24px', height: '24px', fontSize: '0.7rem' }}>D</div>
                          <h4 style={{ color: 'var(--color-secondary)', fontSize: '0.85rem', margin: 0 }}>Dr. Dupont</h4>
                        </div>
                        <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>Il y a 3 jours</span>
                      </div>
                      <p style={{ color: 'var(--color-secondary)', lineHeight: 1.5 }}>
                        Bonjour Jean, les résultats de l'IRM de la semaine dernière sont parfaitement normaux. Aucune anomalie structurelle détectée. On se revoit pour le contrôle annuel !
                      </p>
                    </div>
                  </div>
                </div>
                <button className="btn-secondary" style={{ marginTop: '1.5rem', width: '100%', display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                  <MessageSquare size={16} /> Envoyer un message
                </button>
              </motion.div>

            </div>
          </div>

        </motion.div>
      </div>
    </div>
  );
};

export default ClientDashboard;
