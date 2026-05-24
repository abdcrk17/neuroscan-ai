import React, { useState } from 'react';
import { User, Lock, Bell, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '../../layouts/Sidebar';
import ClientSidebar from '../../layouts/ClientSidebar';
import Header from '../../layouts/Header';
import '../../styles/dashboard.css';

const SettingsPage = () => {
  const userRole = localStorage.getItem('userRole'); // 'medecin' ou 'patient'
  
  const [activeTab, setActiveTab] = useState('profile');
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="dashboard-layout">
      {userRole === 'medecin' ? <Sidebar /> : <ClientSidebar />}
      
      <main className="dashboard-main">
        <Header />
        
        <div className="page-container animate-fade-in" style={{ padding: '2rem', maxWidth: '900px' }}>
          <h1 style={{ fontSize: '1.8rem', color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>Paramètres du Compte</h1>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
            Gérez vos informations personnelles et vos préférences de sécurité.
          </p>

          <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
            {/* Sidebar des Paramètres */}
            <div style={{ width: '250px' }}>
              <div className="card" style={{ padding: '0.5rem' }}>
                <button 
                  onClick={() => setActiveTab('profile')}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', textAlign: 'left', backgroundColor: activeTab === 'profile' ? 'rgba(14,165,233,0.1)' : 'transparent', color: activeTab === 'profile' ? 'var(--color-primary)' : 'var(--color-text-main)', fontWeight: 600, transition: 'all 0.2s' }}
                >
                  <User size={18} /> Mon Profil
                </button>
                <button 
                  onClick={() => setActiveTab('security')}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', textAlign: 'left', backgroundColor: activeTab === 'security' ? 'rgba(14,165,233,0.1)' : 'transparent', color: activeTab === 'security' ? 'var(--color-primary)' : 'var(--color-text-main)', fontWeight: 600, transition: 'all 0.2s' }}
                >
                  <Lock size={18} /> Sécurité
                </button>
                <button 
                  onClick={() => setActiveTab('notifications')}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', textAlign: 'left', backgroundColor: activeTab === 'notifications' ? 'rgba(14,165,233,0.1)' : 'transparent', color: activeTab === 'notifications' ? 'var(--color-primary)' : 'var(--color-text-main)', fontWeight: 600, transition: 'all 0.2s' }}
                >
                  <Bell size={18} /> Notifications
                </button>
              </div>
            </div>

            {/* Contenu des Paramètres */}
            <div style={{ flex: 1 }}>
              <div className="card" style={{ padding: '2rem', minHeight: '500px' }}>
                
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    {activeTab === 'profile' && (
                      <form onSubmit={handleSave}>
                        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><User size={20} color="var(--color-primary)"/> Informations Personnelles</h2>
                        
                        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                          <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.9rem' }}>Prénom</label>
                            <input type="text" defaultValue={userRole === 'medecin' ? "Jean" : "Alex"} style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                          </div>
                          <div style={{ flex: 1 }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.9rem' }}>Nom</label>
                            <input type="text" defaultValue="Dupont" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                          </div>
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.9rem' }}>Adresse Email</label>
                          <input type="email" defaultValue={userRole === 'medecin' ? "dr.dupont@hopital.fr" : "alex.dupont@email.com"} style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                        </div>

                        {userRole === 'medecin' && (
                          <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.9rem' }}>Spécialité / Département</label>
                            <input type="text" defaultValue="Neurologie" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                          </div>
                        )}

                        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem' }}>
                          {isSaved && <span style={{ color: 'var(--color-success)', fontWeight: 500 }}>Modifications enregistrées !</span>}
                          <button type="submit" className="btn-primary">Enregistrer les modifications</button>
                        </div>
                      </form>
                    )}

                    {activeTab === 'security' && (
                      <form onSubmit={handleSave}>
                        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Lock size={20} color="var(--color-primary)"/> Changer de Mot de passe</h2>
                        
                        <div style={{ marginBottom: '1.5rem' }}>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.9rem' }}>Mot de passe actuel</label>
                          <input type="password" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.9rem' }}>Nouveau mot de passe</label>
                          <input type="password" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500, fontSize: '0.9rem' }}>Confirmer le nouveau mot de passe</label>
                          <input type="password" style={{ width: '100%', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }} />
                        </div>

                        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem' }}>
                          {isSaved && <span style={{ color: 'var(--color-success)', fontWeight: 500 }}>Mot de passe mis à jour !</span>}
                          <button type="submit" className="btn-primary">Mettre à jour la sécurité</button>
                        </div>
                      </form>
                    )}

                    {activeTab === 'notifications' && (
                      <form onSubmit={handleSave}>
                        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Bell size={20} color="var(--color-primary)"/> Préférences de Notifications</h2>
                        
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 0', borderBottom: '1px solid var(--color-border)' }}>
                          <div>
                            <h4 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Résultats d'Analyses</h4>
                            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Être alerté lorsqu'une IA a terminé son rapport.</p>
                          </div>
                          <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                            <input type="checkbox" defaultChecked style={{ opacity: 0, width: 0, height: 0 }} />
                            <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'var(--color-primary)', borderRadius: '34px', transition: '.4s' }}></span>
                            <span style={{ position: 'absolute', content: '""', height: '16px', width: '16px', left: '30px', bottom: '4px', backgroundColor: 'white', borderRadius: '50%', transition: '.4s' }}></span>
                          </label>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem 0' }}>
                          <div>
                            <h4 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>Mises à jour Système</h4>
                            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Recevoir les nouveautés de l'algorithme Neuroscan.</p>
                          </div>
                          <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '24px' }}>
                            <input type="checkbox" style={{ opacity: 0, width: 0, height: 0 }} />
                            <span style={{ position: 'absolute', cursor: 'pointer', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'var(--color-border)', borderRadius: '34px', transition: '.4s' }}></span>
                            <span style={{ position: 'absolute', content: '""', height: '16px', width: '16px', left: '4px', bottom: '4px', backgroundColor: 'white', borderRadius: '50%', transition: '.4s' }}></span>
                          </label>
                        </div>

                        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '1rem' }}>
                          {isSaved && <span style={{ color: 'var(--color-success)', fontWeight: 500 }}>Préférences enregistrées !</span>}
                          <button type="submit" className="btn-primary">Enregistrer les préférences</button>
                        </div>
                      </form>
                    )}
                  </motion.div>
                </AnimatePresence>

              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default SettingsPage;
