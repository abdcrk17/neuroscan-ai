import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Brain, Activity, LogOut } from 'lucide-react';
import './Header.css';

const Header = () => {
  const navigate = useNavigate();
  // On vérifie si l'utilisateur est connecté via le localStorage
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const userRole = localStorage.getItem('userRole');

  const handleLogout = () => {
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    navigate('/login');
  };

  return (
    <header className="main-header border-b">
      <div className="header-container">
        <Link to="/" className="brand-link">
          <div className="brand-logo">
            <Brain className="lucide-icon" size={28} color="var(--color-primary)" />
            <span className="brand-text">Neuroscan AI</span>
          </div>
        </Link>
        
        <nav className="header-nav">
          {isAuthenticated ? (
            <>
              {userRole === 'medecin' && (
                <Link to="/upload" className="nav-link">Nouvelle Analyse</Link>
              )}
              <Link to="/dashboard" className="nav-link">
                <Activity size={18} />
                Mon Espace
              </Link>
              <button 
                onClick={handleLogout} 
                className="btn-secondary" 
                style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
              >
                <LogOut size={16} />
                Déconnexion
              </button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link to="/login" className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem', backgroundColor: 'transparent', border: '1px solid var(--color-border)' }}>
                Connexion
              </Link>
              <Link to="/register" className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                S'inscrire
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
