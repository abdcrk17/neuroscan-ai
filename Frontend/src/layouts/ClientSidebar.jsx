import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, Brain, Settings, FileText } from 'lucide-react';
import './ClientSidebar.css';

const ClientSidebar = () => {
  return (
    <aside className="client-sidebar">
      <Link to="/" className="sidebar-brand" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
        <Brain className="lucide-icon" size={24} color="var(--color-primary)" />
        <span style={{ fontWeight: 600, fontSize: '1.25rem', color: 'var(--color-primary)' }}>Neuroscan AI</span>
      </Link>
      
      <nav className="sidebar-nav">
        <NavLink 
          to="/dashboard-client" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
          end
        >
          <LayoutDashboard size={20} />
          <span>Mon Dossier</span>
        </NavLink>
        
        <NavLink 
          to="/history" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
        >
          <FileText size={20} />
          <span>Documents & Résultats</span>
        </NavLink>

        <div className="sidebar-divider"></div>
        
        <NavLink 
          to="/settings" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
        >
          <Settings size={20} />
          <span>Mes Paramètres</span>
        </NavLink>
      </nav>
      
      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar-client">JD</div>
          <div className="user-details">
            <span className="user-name">Jean Dupont</span>
            <span className="user-role">Patient</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default ClientSidebar;
