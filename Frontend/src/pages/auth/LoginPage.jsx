import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { patientLogin, docLogin } from "../../Redux/Users/actions";
import { useNavigate, Link } from "react-router-dom";
import { Lock, User, AlertCircle, UserCircle, Stethoscope } from "lucide-react";
import Header from "../../layouts/Header";
import { motion } from "framer-motion";
import "./LoginPage.css";

const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error } = useSelector((state) => state.user);
  const [role, setRole] = useState("medecin");
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [localError, setLocalError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLocalError("");
    const action = role === "medecin" ? docLogin : patientLogin;
    const result = await dispatch(action(credentials));
    if (result.meta.requestStatus === "fulfilled") {
      navigate(role === "medecin" ? "/dashboard" : "/dashboard-client");
    } else {
      setLocalError(result.payload || "Connexion impossible");
    }
  };

  return (
    <div className="login-layout">
      <Header />
      <main className="login-main page-container">
        <motion.div
          className="login-card card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="role-tabs">
            <button
              className={`role-tab ${role === "medecin" ? "active" : ""}`}
              onClick={() => { setRole("medecin"); setLocalError(""); }}
              type="button"
            >
              <Stethoscope size={18} /> Je suis Médecin
            </button>
            <button
              className={`role-tab ${role === "patient" ? "active" : ""}`}
              onClick={() => { setRole("patient"); setLocalError(""); }}
              type="button"
            >
              <UserCircle size={18} /> Je suis Patient
            </button>
          </div>

          <div className="login-header">
            <div className="login-icon-wrapper">
              {role === "medecin" ? <Lock size={32} /> : <UserCircle size={32} />}
            </div>
            <h2>{role === "medecin" ? "Accès Professionnel" : "Espace Patient"}</h2>
            <p>Connectez-vous pour accéder à Neuroscan AI</p>
          </div>

          {(localError || error) && (
            <div className="login-error">
              <AlertCircle size={18} />
              <span>{localError || error}</span>
            </div>
          )}

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <label htmlFor="email">Adresse email</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder={role === "medecin" ? "dr.nom@hopital.ma" : "patient@exemple.com"}
                  value={credentials.email}
                  onChange={(event) =>
                    setCredentials({ ...credentials, email: event.target.value })
                  }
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
                  placeholder="Votre mot de passe"
                  value={credentials.password}
                  onChange={(event) =>
                    setCredentials({ ...credentials, password: event.target.value })
                  }
                  required
                />
              </div>
            </div>
            <button type="submit" className="btn-primary login-btn" disabled={loading}>
              {loading ? "Connexion en cours..." : "Se connecter"}
            </button>
          </form>

          <div className="login-footer">
            <p>
              Vous n'avez pas encore de compte ?{" "}
              <Link to="/register" className="forgot-password">S'inscrire ici</Link>
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default LoginPage;
