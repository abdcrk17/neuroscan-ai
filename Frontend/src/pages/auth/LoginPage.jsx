import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, User, AlertCircle, UserCircle, Stethoscope } from 'lucide-react';
import Header from '../../layouts/Header';
import './LoginPage.css';

const LoginPage = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('medecin'); // 'medecin' ou 'patient'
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

    // Simulation de l'appel backend pour la démonstration
    setTimeout(() => {
      if (credentials.email && credentials.password) {
        // En vrai, le backend validerait l'email/mdp et renverrait le rôle dans le token
        localStorage.setItem('isAuthenticated', 'true');
        localStorage.setItem('userRole', role);
        
        // Redirection logique en fonction du rôle sélectionné
        if (role === 'medecin') {
          navigate('/dashboard');
        } else {
          navigate('/dashboard-client');
        }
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
          
          <div className="role-tabs">
            <button 
              className={`role-tab ${role === 'medecin' ? 'active' : ''}`}
              onClick={() => { setRole('medecin'); setError(''); }}
              type="button"
            >
              <Stethoscope size={18} />
              Je suis Médecin
            </button>
            <button 
              className={`role-tab ${role === 'patient' ? 'active' : ''}`}
              onClick={() => { setRole('patient'); setError(''); }}
              type="button"
            >
              <UserCircle size={18} />
              Je suis Patient
            </button>
          </div>

          <div className="login-header">
            <div className="login-icon-wrapper">
              {role === 'medecin' ? (
                <Lock size={32} color="var(--color-primary)" />
              ) : (
                <UserCircle size={32} color="var(--color-primary)" />
              )}
            </div>
            <h2>{role === 'medecin' ? 'Accès Professionnel' : 'Espace Patient'}</h2>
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
                  placeholder={role === 'medecin' ? "dr.dupont@hopital.fr" : "jean.dupont@email.com"}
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
            <p style={{ marginBottom: '1rem' }}>
              Vous n'avez pas encore de compte ? <Link to="/register" className="forgot-password">S'inscrire ici</Link>
            </p>
            {role === 'medecin' ? (
              <p>Système réservé au personnel médical autorisé. Toute tentative d'accès frauduleux est surveillée.</p>
            ) : (
              <p>Consultez vos résultats médicaux de manière sécurisée et confidentielle.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;
