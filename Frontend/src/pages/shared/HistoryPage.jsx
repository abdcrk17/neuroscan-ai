import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Calendar, FileText, ChevronRight } from 'lucide-react';
import Sidebar from '../../layouts/Sidebar';
import ClientSidebar from '../../layouts/ClientSidebar';
import Header from '../../layouts/Header';
import '../../styles/dashboard.css'; // On réutilise le style du tableau de bord

const mockHistory = [
  { id: 'IRM-2023-001', date: '12 Oct 2023', patient: 'Jean Dupont', status: 'Analysé', result: 'Bénin', confidence: '98%' },
  { id: 'IRM-2023-002', date: '15 Oct 2023', patient: 'Marie Curie', status: 'Analysé', result: 'Suspect', confidence: '85%' },
  { id: 'IRM-2023-003', date: '18 Oct 2023', patient: 'Alan Turing', status: 'En attente', result: '-', confidence: '-' },
  { id: 'IRM-2023-004', date: '22 Oct 2023', patient: 'Ada Lovelace', status: 'Analysé', result: 'Bénin', confidence: '99%' },
];

const HistoryPage = () => {
  const navigate = useNavigate();
  const userRole = localStorage.getItem('userRole'); // 'medecin' ou 'patient'
  const [searchTerm, setSearchTerm] = useState('');

  const filteredHistory = mockHistory.filter(item => 
    item.patient.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard-layout">
      {userRole === 'medecin' ? <Sidebar /> : <ClientSidebar />}
      
      <main className="dashboard-main">
        <Header />
        
        <div className="page-container animate-fade-in" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
            <div>
              <h1 style={{ fontSize: '1.8rem', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>
                {userRole === 'medecin' ? 'Historique des Analyses' : 'Mes Examens Passés'}
              </h1>
              <p style={{ color: 'var(--color-text-muted)' }}>
                Consultez et filtrez {userRole === 'medecin' ? 'les résultats de tous vos patients' : 'votre dossier médical'}.
              </p>
            </div>
            
            {userRole === 'medecin' && (
              <button onClick={() => navigate('/upload')} className="btn-primary">
                Nouvelle Analyse
              </button>
            )}
          </div>

          <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div className="input-with-icon" style={{ flex: 2, minWidth: '250px' }}>
                <Search size={18} className="input-icon" />
                <input 
                  type="text" 
                  placeholder={userRole === 'medecin' ? "Rechercher un patient ou un ID..." : "Rechercher par ID..."} 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                />
              </div>
              <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'transparent' }}>
                <Filter size={18} /> Filtrer
              </button>
              <button className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', backgroundColor: 'transparent' }}>
                <Calendar size={18} /> Date
              </button>
            </div>
          </div>

          <div className="card" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-main)' }}>
                  <th style={{ padding: '1rem 1.5rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>ID Examen</th>
                  <th style={{ padding: '1rem 1.5rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>Date</th>
                  {userRole === 'medecin' && (
                    <th style={{ padding: '1rem 1.5rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>Patient</th>
                  )}
                  <th style={{ padding: '1rem 1.5rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>Statut</th>
                  <th style={{ padding: '1rem 1.5rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>Résultat IA</th>
                  <th style={{ padding: '1rem 1.5rem', color: 'var(--color-text-muted)', fontWeight: 500 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((item, index) => (
                  <tr key={index} style={{ borderBottom: '1px solid var(--color-border)', transition: 'background-color 0.2s' }} className="hover:bg-slate-50">
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>{item.id}</td>
                    <td style={{ padding: '1rem 1.5rem', color: 'var(--color-text-muted)' }}>{item.date}</td>
                    {userRole === 'medecin' && (
                      <td style={{ padding: '1rem 1.5rem' }}>{item.patient}</td>
                    )}
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span style={{ 
                        padding: '0.25rem 0.75rem', 
                        borderRadius: 'var(--radius-full)', 
                        fontSize: '0.85rem',
                        backgroundColor: item.status === 'Analysé' ? 'var(--color-success-light)' : 'var(--color-warning)',
                        color: item.status === 'Analysé' ? 'var(--color-success)' : '#b45309'
                      }}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: item.result === 'Suspect' ? 'var(--color-danger)' : 'inherit' }}>
                      {item.result} {item.confidence !== '-' && <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>({item.confidence})</span>}
                    </td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <button 
                        onClick={() => navigate('/results/demo')}
                        style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-primary)', fontWeight: 500 }}
                        disabled={item.status !== 'Analysé'}
                      >
                        <FileText size={16} /> Voir <ChevronRight size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredHistory.length === 0 && (
              <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                Aucun examen trouvé.
              </div>
            )}
          </div>
          
        </div>
      </main>
    </div>
  );
};

export default HistoryPage;
