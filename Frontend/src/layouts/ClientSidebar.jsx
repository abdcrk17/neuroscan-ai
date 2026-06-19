import React, { useState, useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { LayoutDashboard, Brain, Settings, FileText, Menu } from 'lucide-react';
import './ClientSidebar.css';
import { useSelector } from 'react-redux';

const ClientSidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(window.innerWidth <= 768);
  const user = useSelector((state) => state.user.user);
  const initials = `${user?.prenom?.[0] || ''}${user?.nom?.[0] || ''}`.toUpperCase() || 'PT';

  useEffect(() => {
    const handleToggle = () => setIsCollapsed(prev => !prev);
    window.addEventListener('toggle-sidebar', handleToggle);
    return () => window.removeEventListener('toggle-sidebar', handleToggle);
  }, []);

  return (
    <>
      <div className={`sidebar-overlay ${!isCollapsed ? 'active' : ''}`} onClick={() => setIsCollapsed(true)}></div>
      <aside className={`client-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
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
          <div className="user-avatar-client">{initials}</div>
          {!isCollapsed && (
            <div className="user-details">
              <span className="user-name">{user?.prenom} {user?.nom}</span>
              <span className="user-role">Patient</span>
            </div>
          )}
        </div>
      </div>
    </aside>
    </>
  );
};

export default ClientSidebar;
