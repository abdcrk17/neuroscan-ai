import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Brain, Activity, LogOut, Menu } from 'lucide-react';
import './Header.css';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../Redux/Users/actions';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const authenticated = useSelector((state) => state.user.authenticated);
  // On vérifie si l'utilisateur est connecté via le localStorage
  const isAuthenticated = authenticated;
  const userRole = localStorage.getItem('userRole');

  // Si on est sur une page avec Sidebar, on masque le logo du Header pour éviter les doublons
  const hasSidebar = ['/dashboard', '/dashboard-client', '/history', '/settings', '/upload', '/classes'].includes(location.pathname);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="main-header border-b">
      <div className="header-container">
        {!hasSidebar ? (
          <Link to="/" className="brand-link">
            <div className="brand-logo">
              <Brain className="lucide-icon" size={28} color="var(--color-primary)" />
              <span className="brand-text">Neuroscan AI</span>
            </div>
          </Link>
        ) : (
          <button className="mobile-menu-btn" onClick={() => window.dispatchEvent(new Event('toggle-sidebar'))}>
            <Menu size={24} color="var(--color-secondary)" />
          </button>
        )}
        
        <nav className="header-nav">
          {isAuthenticated ? (
            <>
              {!hasSidebar && userRole === 'medecin' && location.pathname !== '/upload' && (
                <Link to="/upload" className="nav-link">Nouvelle Analyse</Link>
              )}
              {!hasSidebar && (
                <Link to={userRole === 'patient' ? "/dashboard-client" : "/dashboard"} className="nav-link">
                  <Activity size={18} />
                  Mon Espace
                </Link>
              )}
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
