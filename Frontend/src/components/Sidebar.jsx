import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Clock, Settings, FileSearch } from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <FileSearch className="lucide-icon" size={24} color="var(--color-primary)" />
        <span>Neuroscan AI</span>
      </div>
      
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

        <a href="#" className="sidebar-link">
          <Clock size={20} />
          <span>Historique Brut</span>
        </a>

        <div className="sidebar-divider"></div>
        
        <a href="#" className="sidebar-link">
          <Settings size={20} />
          <span>Paramètres</span>
        </a>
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
