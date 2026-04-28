import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  // On vérifie si l'utilisateur est connecté.
  // Dans un cas réel, on vérifierait la présence d'un token (ex: localStorage.getItem('token'))
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';

  if (!isAuthenticated) {
    // Si l'utilisateur n'est pas connecté, on le redirige vers la page de login
    return <Navigate to="/login" replace />;
  }

  // S'il est connecté, on affiche le composant demandé
  return children;
};

export default ProtectedRoute;
