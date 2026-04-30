import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileSearch, Settings, FileText } from 'lucide-react';
import './ClientSidebar.css';

const ClientSidebar = () => {
  return (
    <aside className="client-sidebar">
      <div className="sidebar-brand">
        <FileSearch className="lucide-icon" size={24} color="var(--color-primary)" />
        <span>Neuroscan AI</span>
      </div>
      
      <nav className="sidebar-nav">
        <NavLink 
          to="/dashboard-client" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
          end
        >
          <LayoutDashboard size={20} />
          <span>Mon Dossier</span>
        </NavLink>
        
        <a href="#" className="sidebar-link">
          <FileText size={20} />
          <span>Documents & Résultats</span>
        </a>

        <div className="sidebar-divider"></div>
        
        <a href="#" className="sidebar-link">
          <Settings size={20} />
          <span>Mes Paramètres</span>
        </a>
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
