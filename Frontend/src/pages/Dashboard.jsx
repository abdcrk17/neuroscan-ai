import React from 'react';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { Search, Filter, TrendingUp, AlertTriangle, Users } from 'lucide-react';
import './Dashboard.css';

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
        {/* Un Header simplifié pour l'espace applicatif */}
        <header className="dashboard-header">
          <div className="search-bar">
            <Search size={18} color="var(--color-text-muted)" />
            <input type="text" placeholder="Rechercher un dossier patient, ID..." />
          </div>
          <div className="header-actions">
            <button className="btn-secondary">
              <Filter size={18} /> Filtres
            </button>
            <button className="btn-primary">
              Nouvelle Analyse
            </button>
          </div>
        </header>

        <div className="dashboard-content animate-fade-in">
          
          <div className="dashboard-title">
            <h2>Vue d'ensemble</h2>
            <p>Résumé des activités d'inférence IA du service</p>
          </div>

          {/* Stats Cards */}
          <div className="stats-grid">
            <div className="stat-card card">
              <div className="stat-icon bg-blue">
                 <Users size={24} color="var(--color-primary)" />
              </div>
              <div className="stat-details">
                <h3>Total Analyses</h3>
                <span className="stat-value">1,284</span>
                <span className="stat-trend positive">+12% ce mois</span>
              </div>
            </div>
            
            <div className="stat-card card">
              <div className="stat-icon bg-red">
                 <AlertTriangle size={24} color="var(--color-danger)" />
              </div>
              <div className="stat-details">
                <h3>Anomalies Détectées</h3>
                <span className="stat-value">142</span>
                <span className="stat-trend neutral">11% du total</span>
              </div>
            </div>

            <div className="stat-card card">
              <div className="stat-icon bg-green">
                 <TrendingUp size={24} color="var(--color-success)" />
              </div>
              <div className="stat-details">
                <h3>Précision Moy. IA</h3>
                <span className="stat-value">97.8%</span>
                <span className="stat-trend positive">Stable</span>
              </div>
            </div>
          </div>

          {/* History Table */}
          <div className="history-section card">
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
          </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
