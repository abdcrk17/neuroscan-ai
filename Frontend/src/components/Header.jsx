import React from 'react';
import { Link } from 'react-router-dom';
import { Brain, Activity } from 'lucide-react';
import './Header.css';

const Header = () => {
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
          <Link to="/upload" className="nav-link">Nouvelle Analyse</Link>
          <Link to="/dashboard" className="nav-link">
            <Activity size={18} />
            Espace Praticien
          </Link>
          <Link to="/login" className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
            Connexion
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
