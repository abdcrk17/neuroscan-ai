import React from 'react';
import ClientSidebar from '../components/ClientSidebar';
import { Search, Filter, ShieldCheck, Activity, Calendar } from 'lucide-react';
import './ClientDashboard.css';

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
        <header className="dashboard-header client-header">
          <div className="header-info">
            <h2>Espace Patient Sécurisé</h2>
          </div>
          <div className="header-actions">
            <button className="btn-secondary">
              <Calendar size={18} /> Prendre Rendez-vous
            </button>
          </div>
        </header>

        <div className="dashboard-content animate-fade-in">
          
          <div className="dashboard-title">
            <h2>Bonjour, Jean !</h2>
            <p>Voici l'historique de vos examens et analyses médicales.</p>
          </div>

          <div className="patient-alert-card card">
            <div className="alert-icon">
              <Activity size={24} color="var(--color-primary)" />
            </div>
            <div className="alert-text">
              <h4>Votre dernière analyse IRM est en cours de traitement par le Dr. Dupont.</h4>
              <p>Vous recevrez une notification par email dès que les résultats seront validés et disponibles ici.</p>
            </div>
          </div>

          <div className="history-section card" style={{ marginTop: '2rem' }}>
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
          </div>

        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
