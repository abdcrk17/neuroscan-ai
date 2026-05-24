import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, Lock, AlertCircle, UserCircle, Stethoscope, Mail, Hash, Calendar, CreditCard } from 'lucide-react';
import Header from '../../layouts/Header';
import './LoginPage.css'; // On réutilise le style de la page de login

const SignupPage = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState('medecin'); // 'medecin' ou 'patient'
  const [formData, setFormData] = useState({
    prenom: '',
    nom: '',
    email: '',
    password: '',
    confirmPassword: '',
    // Champs Medecin
    specialite: '',
    numeroOrdre: '',
    // Champs Patient
    dateNaissance: '',
    numeroCIN: ''
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setIsLoading(true);

    /* 
      TODO: Intégration Backend - Inscription
      Ici, vous enverrez les données (formData) avec le `role` à votre backend.
      Ex: const response = await fetch('/api/auth/register', { ... })
    */
    setTimeout(() => {
      // Simulation de création de compte réussie
      setIsLoading(false);
      navigate('/login');
    }, 1500);
  };

  return (
    <div className="login-layout">
      <Header />
      
      <main className="login-main page-container">
        <div className="login-card card animate-fade-in" style={{ maxWidth: '550px' }}>
          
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

          <div className="login-header" style={{ paddingBottom: '1rem', marginBottom: '1rem' }}>
            <div className="login-icon-wrapper">
              <UserPlus size={32} color="var(--color-primary)" />
            </div>
            <h2>Créer un compte {role === 'medecin' ? 'Professionnel' : 'Patient'}</h2>
            <p>Remplissez le formulaire ci-dessous pour vous inscrire</p>
          </div>

          {error && (
            <div className="login-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit}>
            
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div className="input-group" style={{ flex: 1 }}>
                <label htmlFor="prenom">Prénom</label>
                <div className="input-with-icon">
                  <User size={18} className="input-icon" />
                  <input type="text" id="prenom" name="prenom" value={formData.prenom} onChange={handleChange} required />
                </div>
              </div>
              <div className="input-group" style={{ flex: 1 }}>
                <label htmlFor="nom">Nom</label>
                <div className="input-with-icon">
                  <User size={18} className="input-icon" />
                  <input type="text" id="nom" name="nom" value={formData.nom} onChange={handleChange} required />
                </div>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="email">Adresse Email</label>
              <div className="input-with-icon">
                <Mail size={18} className="input-icon" />
                <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} required />
              </div>
            </div>

            {/* Champs spécifiques au Médecin */}
            {role === 'medecin' && (
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label htmlFor="specialite">Spécialité</label>
                  <div className="input-with-icon">
                    <Stethoscope size={18} className="input-icon" />
                    <input type="text" id="specialite" name="specialite" placeholder="Neurologue" value={formData.specialite} onChange={handleChange} required />
                  </div>
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label htmlFor="numeroOrdre">N° d'Ordre</label>
                  <div className="input-with-icon">
                    <Hash size={18} className="input-icon" />
                    <input type="text" id="numeroOrdre" name="numeroOrdre" value={formData.numeroOrdre} onChange={handleChange} required />
                  </div>
                </div>
              </div>
            )}

            {/* Champs spécifiques au Patient */}
            {role === 'patient' && (
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label htmlFor="numeroCIN">N° Carte Nationale (CIN)</label>
                  <div className="input-with-icon">
                    <CreditCard size={18} className="input-icon" />
                    <input type="text" id="numeroCIN" name="numeroCIN" value={formData.numeroCIN} onChange={handleChange} required />
                  </div>
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label htmlFor="dateNaissance">Date de naissance</label>
                  <div className="input-with-icon">
                    <Calendar size={18} className="input-icon" />
                    <input type="date" id="dateNaissance" name="dateNaissance" value={formData.dateNaissance} onChange={handleChange} required />
                  </div>
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem' }}>
              <div className="input-group" style={{ flex: 1 }}>
                <label htmlFor="password">Mot de passe</label>
                <div className="input-with-icon">
                  <Lock size={18} className="input-icon" />
                  <input type="password" id="password" name="password" value={formData.password} onChange={handleChange} required />
                </div>
              </div>
              <div className="input-group" style={{ flex: 1 }}>
                <label htmlFor="confirmPassword">Confirmer</label>
                <div className="input-with-icon">
                  <Lock size={18} className="input-icon" />
                  <input type="password" id="confirmPassword" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required />
                </div>
              </div>
            </div>

            <button type="submit" className="btn-primary login-btn" disabled={isLoading}>
              {isLoading ? 'Création en cours...' : 'Créer mon compte'}
            </button>
          </form>
          
          <div className="login-footer">
            <p style={{ marginBottom: '1rem' }}>
              Vous avez déjà un compte ? <Link to="/login" className="forgot-password">Connectez-vous ici</Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SignupPage;
