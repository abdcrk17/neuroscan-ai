import React from 'react';
import Sidebar from '../../layouts/Sidebar';
import Header from '../../layouts/Header';
import { Search, Filter, TrendingUp, AlertTriangle, Users, Calendar, MessageSquare, ArrowRight, Activity, PlusCircle, CheckCircle2, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
import '../../styles/dashboard.css';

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

const Dashboard = () => {
  // Mock Data
  const recentAnalyses = [
    { id: 'AN-8902', patientId: 'PAT-2023-089', date: '2023-11-20', result: 'Anomalie', score: 98.4, status: 'À Valider' },
    { id: 'AN-8901', patientId: 'PAT-2023-042', date: '2023-11-20', result: 'Normal', score: 99.1, status: 'Validé' },
    { id: 'AN-8900', patientId: 'PAT-2023-115', date: '2023-11-19', result: 'Normal', score: 95.8, status: 'Validé' },
    { id: 'AN-8899', patientId: 'PAT-2023-076', date: '2023-11-18', result: 'Anomalie', score: 87.2, status: 'Validé' },
  ];

  return (
    <div className="dashboard-layout">
      <Sidebar />
      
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
              <h1 style={{ fontSize: '1.8rem', color: 'var(--color-secondary)', marginBottom: '0.5rem' }}>Vue d'ensemble</h1>
              <p style={{ color: 'var(--color-text-muted)' }}>Résumé des activités d'inférence IA du service</p>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="btn-secondary" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <Search size={18} /> Rechercher
              </button>
              <button className="btn-primary" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <PlusCircle size={18} /> Nouvelle Analyse
              </button>
            </div>
          </div>

          <div className="dashboard-bento">
            {/* Colonne Principale (8/12) */}
            <div style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Stats Cards (en ligne) */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                <Tilt tiltMaxAngleX={5} tiltMaxAngleY={5} glareEnable={true} glareMaxOpacity={0.05} scale={1.02} transitionSpeed={1000} className="stat-card card">
                  <div className="stat-icon bg-blue">
                     <Users size={24} color="var(--color-primary)" />
                  </div>
                  <div className="stat-details">
                    <h3>Total Analyses</h3>
                    <span className="stat-value">1,284</span>
                    <span className="stat-trend positive">+12% ce mois</span>
                  </div>
                </Tilt>
                <Tilt tiltMaxAngleX={5} tiltMaxAngleY={5} glareEnable={true} glareMaxOpacity={0.05} scale={1.02} transitionSpeed={1000} className="stat-card card">
                  <div className="stat-icon bg-red">
                     <AlertTriangle size={24} color="var(--color-danger)" />
                  </div>
                  <div className="stat-details">
                    <h3>Anomalies</h3>
                    <span className="stat-value">142</span>
                    <span className="stat-trend neutral">11% du total</span>
                  </div>
                </Tilt>
                <Tilt tiltMaxAngleX={5} tiltMaxAngleY={5} glareEnable={true} glareMaxOpacity={0.05} scale={1.02} transitionSpeed={1000} className="stat-card card">
                  <div className="stat-icon bg-green">
                     <TrendingUp size={24} color="var(--color-success)" />
                  </div>
                  <div className="stat-details">
                    <h3>Précision IA</h3>
                    <span className="stat-value">97.8%</span>
                    <span className="stat-trend positive">Stable</span>
                  </div>
                </Tilt>
              </div>

              {/* Activity Chart */}
              <motion.div variants={fadeUp} className="bento-card card">
                <div className="bento-card-header">
                  <h3><Activity size={18} /> Activité d'Inférence (7 derniers jours)</h3>
                </div>
                <div className="chart-container">
                  {[40, 65, 45, 80, 50, 95, 60].map((val, i) => (
                    <div className="chart-bar-wrapper" key={i}>
                      <div className="chart-bar" style={{ height: `${val}%` }}></div>
                      <span className="chart-label">J-{6 - i}</span>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* History Table */}
              <motion.div variants={fadeUp} className="history-section card" style={{ flex: 1 }}>
                <div className="card-header">
                  <h3><FileText size={18} /> Historique Récent</h3>
                </div>
                <div className="table-wrapper">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>ID Analyse</th>
                        <th>Patient ID</th>
                        <th>Date</th>
                        <th>Résultat IA</th>
                        <th>Statut</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentAnalyses.slice(0,3).map((item, index) => (
                        <tr key={index}>
                          <td className="font-medium">{item.id}</td>
                          <td>{item.patientId}</td>
                          <td>{item.date}</td>
                          <td>
                            <span className={`badge ${item.result === 'Anomalie' ? 'badge-danger' : 'badge-success'}`}>
                              {item.result}
                            </span>
                          </td>
                          <td>
                            <span className={`status-text ${item.status === 'À Valider' ? 'text-warning' : 'text-muted'}`}>
                              {item.status}
                            </span>
                          </td>
                          <td>
                            <a href={`/results/${item.id}`} className="link-action">Consulter</a>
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
              
              {/* Urgent Cases */}
              <motion.div variants={fadeUp} className="bento-card card" style={{ borderColor: 'var(--color-danger-light)' }}>
                <div className="bento-card-header">
                  <h3 style={{ color: 'var(--color-danger)' }}><AlertTriangle size={18} /> Cas Urgents à Valider</h3>
                </div>
                <div className="urgent-list">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: '1px solid var(--color-border)' }}>
                    <div>
                      <h4 style={{ fontSize: '0.9rem', marginBottom: '0.2rem' }}>PAT-2023-089 <span className="badge badge-danger" style={{ fontSize: '0.65rem' }}>Gliome 98%</span></h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>En attente depuis 2h</p>
                    </div>
                    <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Traiter</button>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0' }}>
                    <div>
                      <h4 style={{ fontSize: '0.9rem', marginBottom: '0.2rem' }}>PAT-2023-091 <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>Méningiome 85%</span></h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>En attente depuis 5h</p>
                    </div>
                    <button className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Traiter</button>
                  </div>
                </div>
              </motion.div>

              {/* Agenda / Calendar */}
              <motion.div variants={fadeUp} className="bento-card card calendar-widget">
                <div className="bento-card-header">
                  <h3><Calendar size={18} /> Agenda du Jour</h3>
                </div>
                <div>
                  <div className="day-row">
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      <div className="date-box">
                        <span>Nov</span>
                        <strong>24</strong>
                      </div>
                      <div>
                        <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Staff Neurologie</h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>10:00 - Salle 4B</p>
                      </div>
                    </div>
                  </div>
                  <div className="day-row">
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      <div className="date-box" style={{ backgroundColor: 'var(--color-surface)', color: 'var(--color-text-muted)' }}>
                        <span>Nov</span>
                        <strong>24</strong>
                      </div>
                      <div>
                        <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>Consultation - M. Durant</h4>
                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>14:30 - Bureau 12</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Messages Internes */}
              <motion.div variants={fadeUp} className="bento-card card message-widget" style={{ flex: 1 }}>
                <div className="bento-card-header">
                  <h3><MessageSquare size={18} /> Messagerie</h3>
                  <a href="#" style={{ fontSize: '0.8rem', color: 'var(--color-primary)' }}>Voir tout</a>
                </div>
                <div>
                  <div className="msg-row">
                    <div className="msg-avatar">JL</div>
                    <div className="msg-content">
                      <h4>Dr. Jean Lemaire</h4>
                      <p>Peux-tu vérifier le dossier PAT-089 ? L'IA semble avoir...</p>
                    </div>
                  </div>
                  <div className="msg-row">
                    <div className="msg-avatar">M</div>
                    <div className="msg-content">
                      <h4>Marie (Secrétariat)</h4>
                      <p>Le patient de 14h30 est arrivé en salle d'attente.</p>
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
