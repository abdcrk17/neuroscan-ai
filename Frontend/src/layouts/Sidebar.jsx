import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, Users, Clock, Settings, Brain } from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar-brand" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1.5rem', borderBottom: '1px solid var(--color-border)' }}>
        <Brain className="lucide-icon" size={24} color="var(--color-primary)" />
        <span style={{ fontWeight: 600, fontSize: '1.25rem', color: 'var(--color-primary)' }}>Neuroscan AI</span>
      </Link>
      
      <nav className="sidebar-nav">
        <NavLink 
          to="/dashboard" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
          end
        >
          <LayoutDashboard size={20} />
          <span>Vue d'ensemble</span>
        </NavLink>
        
        <NavLink 
          to="/upload" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
        >
          <Users size={20} />
          <span>Nouveau Patient</span>
        </NavLink>

        <NavLink 
          to="/history" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
        >
          <Clock size={20} />
          <span>Historique Brut</span>
        </NavLink>

        <div className="sidebar-divider"></div>
        
        <NavLink 
          to="/settings" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
        >
          <Settings size={20} />
          <span>Paramètres</span>
        </NavLink>
      </nav>
      
      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">Dr.</div>
          <div className="user-details">
            <span className="user-name">Dr. Dupont</span>
            <span className="user-role">Neurologue</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
