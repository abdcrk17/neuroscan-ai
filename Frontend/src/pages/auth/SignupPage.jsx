import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Lock, Mail, Stethoscope, User, UserCircle } from "lucide-react";
import { docRegister, patientRegister } from "../../Redux/Users/actions";
import Header from "../../layouts/Header";
import "./LoginPage.css";

const emptyForm = {
  prenom: "", nom: "", email: "", password: "", confirmPassword: "",
  specialite: "", numeroOrdre: "", dateNaissance: "", numeroCIN: "",
};

const SignupPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const loading = useSelector((state) => state.user.loading);
  const [role, setRole] = useState("medecin");
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    const payload = role === "medecin"
      ? {
          nom: form.nom, prenom: form.prenom, email: form.email,
          password: form.password, specialite: form.specialite, nbrOrdre: form.numeroOrdre,
        }
      : {
          nom: form.nom, prenom: form.prenom, email: form.email,
          password: form.password, cin: form.numeroCIN, datenaiss: form.dateNaissance,
        };
    const result = await dispatch(
      role === "medecin" ? docRegister(payload) : patientRegister(payload),
    );
    if (result.meta.requestStatus === "fulfilled") navigate("/login");
    else setError(result.payload || "Impossible de créer le compte.");
  };

  return (
    <div className="login-layout">
      <Header />
      <main className="login-main page-container">
        <div className="login-card card" style={{ maxWidth: 550 }}>
          <div className="role-tabs">
            <button type="button" className={`role-tab ${role === "medecin" ? "active" : ""}`} onClick={() => setRole("medecin")}>
              <Stethoscope size={18} /> Médecin
            </button>
            <button type="button" className={`role-tab ${role === "patient" ? "active" : ""}`} onClick={() => setRole("patient")}>
              <UserCircle size={18} /> Patient
            </button>
          </div>
          <div className="login-header">
            <h2>Créer un compte {role === "medecin" ? "professionnel" : "patient"}</h2>
          </div>
          {error && <div className="login-error"><AlertCircle size={18} />{error}</div>}
          <form className="login-form" onSubmit={handleSubmit}>
            <div style={{ display: "flex", gap: "1rem" }}>
              {["prenom", "nom"].map((name) => (
                <div className="input-group" style={{ flex: 1 }} key={name}>
                  <label htmlFor={name}>{name === "prenom" ? "Prénom" : "Nom"}</label>
                  <div className="input-with-icon"><User size={18} className="input-icon" /><input id={name} name={name} placeholder={name === "prenom" ? "Ex. Youssef" : "Ex. Khaddi"} value={form[name]} onChange={change} required /></div>
                </div>
              ))}
            </div>
            <div className="input-group">
              <label htmlFor="email">Email</label>
              <div className="input-with-icon"><Mail size={18} className="input-icon" /><input type="email" id="email" name="email" placeholder={role === "medecin" ? "dr.nom@hopital.ma" : "patient@exemple.com"} value={form.email} onChange={change} required /></div>
            </div>
            {role === "medecin" ? (
              <div style={{ display: "flex", gap: "1rem" }}>
                <div className="input-group" style={{ flex: 1 }}><label>Spécialité</label><input name="specialite" placeholder="Ex. Neurologie" value={form.specialite} onChange={change} required /></div>
                <div className="input-group" style={{ flex: 1 }}><label>N° d'ordre</label><input name="numeroOrdre" placeholder="Ex. MED-12345" value={form.numeroOrdre} onChange={change} required /></div>
              </div>
            ) : (
              <div style={{ display: "flex", gap: "1rem" }}>
                <div className="input-group" style={{ flex: 1 }}><label>CIN</label><input name="numeroCIN" placeholder="Ex. AB123456" value={form.numeroCIN} onChange={change} required /></div>
                <div className="input-group" style={{ flex: 1 }}><label>Date de naissance</label><input type="date" name="dateNaissance" value={form.dateNaissance} onChange={change} required /></div>
              </div>
            )}
            <div style={{ display: "flex", gap: "1rem" }}>
              {["password", "confirmPassword"].map((name) => (
                <div className="input-group" style={{ flex: 1 }} key={name}>
                  <label>{name === "password" ? "Mot de passe" : "Confirmer"}</label>
                  <div className="input-with-icon"><Lock size={18} className="input-icon" /><input type="password" name={name} placeholder={name === "password" ? "8 caractères minimum" : "Répétez le mot de passe"} value={form[name]} onChange={change} required minLength={8} /></div>
                </div>
              ))}
            </div>
            <button className="btn-primary login-btn" disabled={loading}>{loading ? "Création..." : "Créer mon compte"}</button>
          </form>
          <div className="login-footer"><Link to="/login">Déjà inscrit ? Se connecter</Link></div>
        </div>
      </main>
    </div>
  );
};

export default SignupPage;
