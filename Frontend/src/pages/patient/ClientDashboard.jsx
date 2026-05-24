import React from 'react';
import ClientSidebar from '../../layouts/ClientSidebar';
import Header from '../../layouts/Header';
import { Search, Filter, ShieldCheck, Activity, Calendar } from 'lucide-react';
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
              <p style={{ color: 'var(--color-text-muted)' }}>Voici l'historique de vos examens et analyses médicales.</p>
            </div>
          </div>

          <motion.div variants={fadeUp}>
            <Tilt tiltMaxAngleX={2} tiltMaxAngleY={2} glareEnable={true} glareMaxOpacity={0.05} scale={1.01} transitionSpeed={1000} className="patient-alert-card card">
              <div className="alert-icon">
                <Activity size={24} color="var(--color-primary)" />
              </div>
              <div className="alert-text">
                <h4>Votre dernière analyse IRM est en cours de traitement par le Dr. Dupont.</h4>
                <p>Vous recevrez une notification par email dès que les résultats seront validés et disponibles ici.</p>
              </div>
            </Tilt>
          </motion.div>

          <motion.div variants={fadeUp} className="history-section card" style={{ marginTop: '2rem' }}>
            <div className="history-header">
              <h3>Vos Dossiers Médicaux</h3>
            </div>
            
            <div className="table-wrapper">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Référence</th>
                    <th>Médecin Référent</th>
                    <th>Date d'Examen</th>
                    <th>Statut du Rapport</th>
                    <th>Conclusion</th>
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
                      <td>{item.result}</td>
                      <td>
                        {item.status === 'Validé' ? (
                          <a href="#" className="link-action">Télécharger PDF</a>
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

        </motion.div>
      </div>
    </div>
  );
};

export default ClientDashboard;
