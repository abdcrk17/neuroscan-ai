import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Ban, ClipboardList, LayoutDashboard, Users, Clock, Settings, Brain, Menu, FolderOpen, UserCog } from 'lucide-react';
import './Sidebar.css';
import { useSelector } from 'react-redux';

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(window.innerWidth <= 768);
  const user = useSelector((state) => state.user.user);
  const initials = `${user?.prenom?.[0] || ''}${user?.nom?.[0] || ''}`.toUpperCase() || 'DR';

  useEffect(() => {
    const handleToggle = () => setIsCollapsed(prev => !prev);
    window.addEventListener('toggle-sidebar', handleToggle);
    return () => window.removeEventListener('toggle-sidebar', handleToggle);
  }, []);

  return (
    <>
      <div className={`sidebar-overlay ${!isCollapsed ? 'active' : ''}`} onClick={() => setIsCollapsed(true)}></div>
      <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <Link to="/" className="sidebar-brand" style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Brain className="lucide-icon" size={24} color="var(--color-primary)" />
          {!isCollapsed && <span className="brand-text" style={{ fontWeight: 600, fontSize: '1.25rem', color: 'var(--color-primary)' }}>Neuroscan AI</span>}
        </Link>
        <button 
          className="toggle-btn" 
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label="Toggle Sidebar"
        >
          <Menu size={20} />
        </button>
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
          <span>Nouvelle Analyse</span>
        </NavLink>

        <NavLink 
          to="/classes" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
        >
          <FolderOpen size={20} />
          <span>Registre Clinique</span>
        </NavLink>

        <NavLink 
          to="/history" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
        >
          <Clock size={20} />
          <span>Historique Brut</span>
        </NavLink>

        <NavLink 
          to="/admin/users" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
        >
          <UserCog size={20} />
          <span>Utilisateurs</span>
        </NavLink>

        <NavLink 
          to="/admin/bans" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
        >
          <Ban size={20} />
          <span>Ban / Unban</span>
        </NavLink>

        <NavLink 
          to="/admin/logs" 
          className={({ isActive }) => isActive ? "sidebar-link active" : "sidebar-link"}
        >
          <ClipboardList size={20} />
          <span>Logs</span>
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
          <div className="user-avatar">{initials}</div>
          {!isCollapsed && (
            <div className="user-details">
              <span className="user-name">Dr. {user?.prenom} {user?.nom}</span>
              <span className="user-role">{user?.specialite || 'Médecin'}</span>
            </div>
          )}
        </div>
      </div>
    </aside>
    </>
  );
};

export default Sidebar;
