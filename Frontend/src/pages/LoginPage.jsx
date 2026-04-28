import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, AlertCircle } from 'lucide-react';
import Header from '../components/Header';
import './LoginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    /* 
      TODO: Intégration Backend - Authentification JWT
      
      try {
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials)
        });
        
        const data = await response.json();
        
        if (response.ok) {
          // 1. Stocker le token JWT (ex: localStorage ou context)
          localStorage.setItem('token', data.token);
          
          // 2. Rediriger vers l'espace sécurisé
          navigate('/dashboard');
        } else {
          setError(data.message || 'Identifiants incorrects');
        }
      } catch (err) {
        setError('Erreur de connexion au serveur');
      } finally {
        setIsLoading(false);
      }
    */

    // Simulation pour la démonstration
    setTimeout(() => {
      if (credentials.email && credentials.password) {
        // Succès simulé
        localStorage.setItem('isAuthenticated', 'true');
        navigate('/dashboard');
      } else {
        setError('Veuillez remplir tous les champs.');
        setIsLoading(false);
      }
    }, 1000);
  };

  return (
    <div className="login-layout">
      <Header />
      
      <main className="login-main page-container">
        <div className="login-card card animate-fade-in">
          <div className="login-header">
            <div className="login-icon-wrapper">
              <Lock size={32} color="var(--color-primary)" />
            </div>
            <h2>Accès Professionnel</h2>
            <p>Connectez-vous pour accéder à Neuroscan AI</p>
          </div>

          {error && (
            <div className="login-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="email">Adresse Email ou Identifiant</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input 
                  type="text" 
                  id="email" 
                  name="email"
                  placeholder="dr.dupont@hopital.fr"
                  value={credentials.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="password">Mot de passe</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input 
                  type="password" 
                  id="password" 
                  name="password"
                  placeholder="••••••••"
                  value={credentials.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="login-options">
              <label className="remember-me">
                <input type="checkbox" />
                <span>Se souvenir de moi</span>
              </label>
              <a href="#" className="forgot-password">Mot de passe oublié ?</a>
            </div>

            <button 
              type="submit" 
              className="btn-primary login-btn"
              disabled={isLoading}
            >
              {isLoading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>
          
          <div className="login-footer">
            <p>Système réservé au personnel médical autorisé. Toute tentative d'accès frauduleux est surveillée.</p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
