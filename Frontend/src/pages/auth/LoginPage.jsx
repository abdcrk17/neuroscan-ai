import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, User, AlertCircle, UserCircle, Stethoscope } from 'lucide-react';
import Header from '../../layouts/Header';
import { motion, AnimatePresence } from 'framer-motion';
import Tilt from 'react-parallax-tilt';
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
        <Tilt tiltMaxAngleX={2} tiltMaxAngleY={2} glareEnable={true} glareMaxOpacity={0.05} scale={1.01} transitionSpeed={1000}>
          <motion.div 
            className="login-card card"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
          
          <div className="role-tabs">
            <motion.button 
              className={`role-tab ${role === 'medecin' ? 'active' : ''}`}
              onClick={() => { setRole('medecin'); setError(''); }}
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
            >
              <Stethoscope size={18} />
              Je suis Médecin
            </motion.button>
            <motion.button 
              className={`role-tab ${role === 'patient' ? 'active' : ''}`}
              onClick={() => { setRole('patient'); setError(''); }}
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
            >
              <UserCircle size={18} />
              Je suis Patient
            </motion.button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key={role}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="login-header"
            >
            <div className="login-icon-wrapper">
              {role === 'medecin' ? (
                <Lock size={32} color="var(--color-primary)" />
              ) : (
                <UserCircle size={32} color="var(--color-primary)" />
              )}
            </div>
            <h2>{role === 'medecin' ? 'Accès Professionnel' : 'Espace Patient'}</h2>
            <p>Connectez-vous pour accéder à Neuroscan AI</p>
            </motion.div>
          </AnimatePresence>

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

            <motion.button 
              type="submit" 
              className="btn-primary login-btn"
              disabled={isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
            >
              {isLoading ? 'Connexion en cours...' : 'Se connecter'}
            </motion.button>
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
          </motion.div>
        </Tilt>
      </main>
    </div>
  );
};

export default LoginPage;
