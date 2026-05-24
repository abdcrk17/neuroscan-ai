import React from 'react';
import Sidebar from '../../layouts/Sidebar';
import Header from '../../layouts/Header';
import { Search, Filter, TrendingUp, AlertTriangle, Users } from 'lucide-react';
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
          </div>

          {/* Stats Cards */}
          <div className="stats-grid">
            <motion.div variants={fadeUp}>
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
            </motion.div>
            
            <motion.div variants={fadeUp}>
              <Tilt tiltMaxAngleX={5} tiltMaxAngleY={5} glareEnable={true} glareMaxOpacity={0.05} scale={1.02} transitionSpeed={1000} className="stat-card card">
              <div className="stat-icon bg-red">
                 <AlertTriangle size={24} color="var(--color-danger)" />
              </div>
              <div className="stat-details">
                <h3>Anomalies Détectées</h3>
                <span className="stat-value">142</span>
                <span className="stat-trend neutral">11% du total</span>
              </div>
              </Tilt>
            </motion.div>

            <motion.div variants={fadeUp}>
              <Tilt tiltMaxAngleX={5} tiltMaxAngleY={5} glareEnable={true} glareMaxOpacity={0.05} scale={1.02} transitionSpeed={1000} className="stat-card card">
              <div className="stat-icon bg-green">
                 <TrendingUp size={24} color="var(--color-success)" />
              </div>
              <div className="stat-details">
                <h3>Précision Moy. IA</h3>
                <span className="stat-value">97.8%</span>
                <span className="stat-trend positive">Stable</span>
              </div>
              </Tilt>
            </motion.div>
          </div>

          {/* History Table */}
          <motion.div variants={fadeUp} className="history-section card">
            <div className="history-header">
              <h3>Dossiers en attente & Historique Récents</h3>
            </div>
            
            <div className="table-wrapper">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>ID Analyse</th>
                    <th>Patient ID</th>
                    <th>Date</th>
                    <th>Résultat IA</th>
                    <th>Confiance</th>
                    <th>Statut</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAnalyses.map((item, index) => (
                    <tr key={index}>
                      <td className="font-medium">{item.id}</td>
                      <td>{item.patientId}</td>
                      <td>{item.date}</td>
                      <td>
                        <span className={`badge ${item.result === 'Anomalie' ? 'badge-danger' : 'badge-success'}`}>
                          {item.result}
                        </span>
                      </td>
                      <td>{item.score}%</td>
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

        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
