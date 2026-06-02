import React from 'react';
import Sidebar from '../../layouts/Sidebar';
import Header from '../../layouts/Header';
import { Search, Filter, TrendingUp, AlertTriangle, Users, Calendar, MessageSquare, ArrowRight, Activity, PlusCircle, FileText, Bell, MoreHorizontal, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import '../../styles/dashboard.css';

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

const Dashboard = () => {
  const recentAnalyses = [
    { id: 'AN-8902', patientName: 'Marc Dubois', patientAge: '45 ans', avatar: 'MD', date: 'Aujourd\'hui, 10:42', result: 'Anomalie', score: 98.4, status: 'À Valider' },
    { id: 'AN-8901', patientName: 'Sophie Leroy', patientAge: '32 ans', avatar: 'SL', date: 'Aujourd\'hui, 09:15', result: 'Normal', score: 99.1, status: 'Validé' },
    { id: 'AN-8900', patientName: 'Alain Morel', patientAge: '67 ans', avatar: 'AM', date: 'Hier, 16:30', result: 'Normal', score: 95.8, status: 'Validé' },
    { id: 'AN-8899', patientName: 'Julie Blanc', patientAge: '28 ans', avatar: 'JB', date: 'Hier, 14:10', result: 'Anomalie', score: 87.2, status: 'Validé' },
    { id: 'AN-8898', patientName: 'Thomas Petit', patientAge: '51 ans', avatar: 'TP', date: 'Hier, 11:05', result: 'Normal', score: 92.5, status: 'Validé' },
  ];

  // SVG Area Chart Data (Mock)
  const chartPoints = "0,150 30,120 60,130 90,80 120,90 150,40 180,60 210,30 240,70 270,20 300,150";

  return (
    <div className="dashboard-layout">
      <Sidebar />
      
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
              <h1 style={{ fontSize: '2rem', color: 'var(--color-secondary)', fontWeight: 800, letterSpacing: '-0.02em' }}>Bonjour, Dr. Dupont</h1>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Filter size={16} /> Filtrer
              </button>
              <button className="btn-primary" style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <PlusCircle size={16} /> Nouvelle Inférence
              </button>
            </div>
          </div>

          {/* KPIs Area */}
          <div className="kpi-grid">
            <motion.div variants={fadeUp} className="saas-card kpi-card">
              <div className="kpi-info">
                <span className="kpi-title">Analyses (30j)</span>
                <span className="kpi-value">1,284</span>
                <span className="kpi-trend" style={{ color: 'var(--color-success)' }}>
                  <TrendingUp size={14} /> +12.5%
                </span>
              </div>
              <svg className="kpi-sparkline" viewBox="0 0 100 40">
                <path d="M0,30 Q10,20 20,25 T40,10 T60,15 T80,5 T100,0" fill="none" stroke="var(--color-success)" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </motion.div>

            <motion.div variants={fadeUp} className="saas-card kpi-card">
              <div className="kpi-info">
                <span className="kpi-title">Anomalies Critiques</span>
                <span className="kpi-value">142</span>
                <span className="kpi-trend" style={{ color: 'var(--color-warning)' }}>
                  <TrendingUp size={14} /> +3.2%
                </span>
              </div>
              <svg className="kpi-sparkline" viewBox="0 0 100 40">
                <path d="M0,20 Q10,30 20,25 T40,35 T60,20 T80,15 T100,5" fill="none" stroke="var(--color-warning)" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </motion.div>

            <motion.div variants={fadeUp} className="saas-card kpi-card">
              <div className="kpi-info">
                <span className="kpi-title">Précision Moyenne IA</span>
                <span className="kpi-value">97.8%</span>
                <span className="kpi-trend" style={{ color: 'var(--color-text-muted)' }}>
                  <ArrowRight size={14} /> Stable
                </span>
              </div>
              <svg className="kpi-sparkline" viewBox="0 0 100 40">
                <path d="M0,10 Q10,12 20,10 T40,11 T60,9 T80,10 T100,8" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </motion.div>
          </div>

          <div className="dashboard-bento">
            {/* Main Content Column */}
            <div style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Monitoring Chart */}
              <motion.div variants={fadeUp} className="saas-card">
                <div className="saas-card-header">
                  <h3>Monitoring des Inférences (Temps Réel)</h3>
                  <button className="btn-secondary" style={{ padding: '0.25rem 0.5rem', background: 'transparent', border: 'none' }}>
                    <MoreHorizontal size={18} color="var(--color-text-muted)" />
                  </button>
                </div>
                <div className="area-chart-container">
                  <svg width="100%" height="100%" viewBox="0 0 300 150" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="colorPrimary" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <polygon points={chartPoints} fill="url(#colorPrimary)" />
                    <polyline points="0,150 30,120 60,130 90,80 120,90 150,40 180,60 210,30 240,70 270,20 300,150" fill="none" stroke="var(--color-primary)" strokeWidth="2" strokeLinejoin="round" />
                  </svg>
                </div>
              </motion.div>

              {/* Patient Queue Table */}
              <motion.div variants={fadeUp} className="saas-card" style={{ flex: 1, padding: 0, overflow: 'hidden' }}>
                <div className="saas-card-header" style={{ padding: '1.5rem 1.5rem 0' }}>
                  <h3>File d'Attente & Historique</h3>
                  <a href="#" style={{ fontSize: '0.85rem', color: 'var(--color-primary)', fontWeight: 600 }}>Voir tout</a>
                </div>
                
                <div className="data-table-wrapper" style={{ border: 'none', borderRadius: 0, marginTop: '1rem' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>ID Analyse</th>
                        <th>Horodatage</th>
                        <th>Confiance IA</th>
                        <th>Statut</th>
                        <th style={{ textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentAnalyses.map((item, index) => (
                        <tr key={index}>
                          <td>
                            <div className="patient-cell">
                              <div className="patient-avatar">{item.avatar}</div>
                              <div className="patient-info">
                                <span className="patient-id">{item.patientName}</span>
                                <span className="patient-age">{item.patientAge}</span>
                              </div>
                            </div>
                          </td>
                          <td style={{ fontFamily: 'monospace', color: 'var(--color-text-muted)' }}>{item.id}</td>
                          <td style={{ fontSize: '0.85rem' }}>{item.date}</td>
                          <td>
                            <div className="confidence-wrapper">
                              <div className="confidence-bar-bg">
                                <div 
                                  className="confidence-bar-fill" 
                                  style={{ 
                                    width: `${item.score}%`,
                                    backgroundColor: item.score > 98 ? 'var(--color-danger)' : item.score > 90 ? 'var(--color-success)' : 'var(--color-warning)'
                                  }}
                                ></div>
                              </div>
                              <span className="confidence-value">{item.score}%</span>
                            </div>
                          </td>
                          <td>
                            <span className={`status-dot ${item.status === 'À Valider' ? 'warning' : 'success'}`}>
                              {item.status}
                            </span>
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button className="btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}>
                              Ouvrir
                            </button>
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
              
              {/* Action Center / Alerts */}
              <motion.div variants={fadeUp} className="saas-card" style={{ borderTop: '4px solid var(--color-danger)' }}>
                <div className="saas-card-header">
                  <h3 style={{ color: 'var(--color-danger)' }}><Bell size={18} /> Centre d'Action</h3>
                  <span style={{ background: 'var(--color-danger)', color: 'white', fontSize: '0.7rem', padding: '0.1rem 0.4rem', borderRadius: '10px', fontWeight: 'bold' }}>2</span>
                </div>
                <div className="alert-list">
                  <div className="alert-item">
                    <div className="alert-info">
                      <h4>Urgence Détectée <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 'normal' }}>(AN-8902)</span></h4>
                      <p>Suspicion Gliome à 98.4% - Validation requise</p>
                    </div>
                    <ChevronRight size={16} color="var(--color-text-muted)" />
                  </div>
                  <div className="alert-item" style={{ borderLeftColor: 'var(--color-warning)', backgroundColor: 'rgba(245, 158, 11, 0.05)' }}>
                    <div className="alert-info">
                      <h4 style={{ color: 'var(--color-secondary)' }}>Mise à jour Dossier <span style={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 'normal' }}>(AN-8891)</span></h4>
                      <p style={{ color: 'var(--color-warning)' }}>Information clinique manquante</p>
                    </div>
                    <ChevronRight size={16} color="var(--color-text-muted)" />
                  </div>
                </div>
              </motion.div>

              {/* Timeline Agenda */}
              <motion.div variants={fadeUp} className="saas-card" style={{ flex: 1 }}>
                <div className="saas-card-header">
                  <h3><Calendar size={18} /> Planning (Aujourd'hui)</h3>
                </div>
                <div className="timeline">
                  <div className="timeline-item">
                    <div className="timeline-dot"></div>
                    <div className="timeline-time">10:00 AM</div>
                    <div className="timeline-content">
                      <h4>Staff Neurologie Mensuel</h4>
                      <p>Salle de réunion 4B - Présentation des cas</p>
                    </div>
                  </div>
                  <div className="timeline-item">
                    <div className="timeline-dot" style={{ backgroundColor: 'var(--color-warning)', borderColor: 'white' }}></div>
                    <div className="timeline-time">14:30 PM</div>
                    <div className="timeline-content">
                      <h4>Consultation : M. Dubois</h4>
                      <p>Bureau 12 - Remise des résultats IRM</p>
                    </div>
                  </div>
                  <div className="timeline-item">
                    <div className="timeline-dot" style={{ backgroundColor: 'var(--color-border)', borderColor: 'white' }}></div>
                    <div className="timeline-time">16:00 PM</div>
                    <div className="timeline-content">
                      <h4 style={{ color: 'var(--color-text-muted)' }}>Revue des dossiers IA</h4>
                      <p>Validation par lots (15 dossiers)</p>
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

export default Dashboard;
