import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = ({ children, role }) => {
  // On vérifie si l'utilisateur est connecté.
  // Dans un cas réel, on vérifierait la présence d'un token (ex: localStorage.getItem('token'))
  const isAuthenticated = useSelector((state) => state.user.authenticated);

  if (!isAuthenticated) {
    // Si l'utilisateur n'est pas connecté, on le redirige vers la page de login
    return <Navigate to="/login" replace />;
  }

  if (role && localStorage.getItem('userRole') !== role) {
    return <Navigate to={localStorage.getItem('userRole') === 'patient' ? '/dashboard-client' : '/dashboard'} replace />;
  }

  // S'il est connecté, on affiche le composant demandé
  return children;
};

export default ProtectedRoute;
