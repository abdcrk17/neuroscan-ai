import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Bell, Lock, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { updatePassword, updatePreferences, updateProfile } from "../../Redux/Users/actions";
import Sidebar from "../../layouts/Sidebar";
import ClientSidebar from "../../layouts/ClientSidebar";
import Header from "../../layouts/Header";
import "../../styles/dashboard.css";

const fieldStyle = {
  width: "100%",
  padding: "0.75rem",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--color-border)",
};

const SettingsPage = () => {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector((state) => state.user);
  const role = user?.role || localStorage.getItem("userRole");
  const [tab, setTab] = useState("profile");
  const [message, setMessage] = useState("");
  const [profile, setProfile] = useState({});
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [preferences, setPreferences] = useState({ analysisResults: true, systemUpdates: false });

  useEffect(() => {
    if (!user) return;
    setProfile({
      prenom: user.prenom || "",
      nom: user.nom || "",
      email: user.email || "",
      specialite: user.specialite || "",
      nbrOrdre: user.nbrOrdre || "",
      cin: user.cin || "",
      datenaiss: user.datenaiss || "",
      age: user.age || "",
    });
    setPreferences({
      analysisResults: user.notifications?.analysisResults ?? true,
      systemUpdates: user.notifications?.systemUpdates ?? false,
    });
  }, [user]);

  const submitProfile = async (event) => {
    event.preventDefault();
    setMessage("");
    const result = await dispatch(updateProfile(profile));
    if (result.meta.requestStatus === "fulfilled") setMessage("Profil mis à jour avec succès.");
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    setMessage("");
    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage("Les nouveaux mots de passe ne correspondent pas.");
      return;
    }
    const result = await dispatch(updatePassword({
      currentPassword: passwords.currentPassword,
      newPassword: passwords.newPassword,
    }));
    if (result.meta.requestStatus === "fulfilled") {
      setMessage("Mot de passe mis à jour avec succès.");
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    }
  };

  const submitPreferences = async (event) => {
    event.preventDefault();
    setMessage("");
    const result = await dispatch(updatePreferences(preferences));
    if (result.meta.requestStatus === "fulfilled") setMessage("Préférences enregistrées.");
  };

  const profileInput = (name, label, type = "text") => (
    <div style={{ marginBottom: "1rem" }}>
      <label htmlFor={name} style={{ display: "block", marginBottom: "0.5rem", fontWeight: 600 }}>{label}</label>
      <input id={name} type={type} value={profile[name] ?? ""} onChange={(event) => setProfile({ ...profile, [name]: event.target.value })} style={fieldStyle} required={["prenom", "nom", "email"].includes(name)} />
    </div>
  );

  const tabButton = (name, label, Icon) => (
    <button type="button" onClick={() => { setTab(name); setMessage(""); }} style={{ display: "flex", gap: "0.75rem", alignItems: "center", width: "100%", padding: "0.85rem 1rem", borderRadius: "var(--radius-sm)", border: "none", cursor: "pointer", background: tab === name ? "var(--color-primary-light)" : "transparent", color: tab === name ? "var(--color-primary)" : "var(--color-text)", fontWeight: tab === name ? 700 : 500 }}>
      <Icon size={18} /> {label}
    </button>
  );

  return (
    <div className="dashboard-layout">
      {role === "medecin" ? <Sidebar /> : <ClientSidebar />}
      <main className="dashboard-main">
        <Header />
        <div className="page-container" style={{ padding: "2rem", maxWidth: 950, margin: "0 auto" }}>
          <h1 style={{ fontSize: "1.75rem", margin: 0 }}>Paramètres du compte</h1>
          <p style={{ color: "var(--color-text-muted)", marginBottom: "2rem", marginTop: "0.5rem" }}>
            Gérez vos informations personnelles et préférences de sécurité.
          </p>

          <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", alignItems: "flex-start" }}>
            <div className="card" style={{ width: 270, padding: "0.75rem" }}>
              {tabButton("profile", "Mon profil", User)}
              {tabButton("security", "Sécurité", Lock)}
              {tabButton("notifications", "Notifications", Bell)}
            </div>

            <div className="card" style={{ padding: "2rem", flex: 1, minWidth: 340, overflow: "hidden" }}>
              {error && <div className="login-error">{error}</div>}
              {message && <div style={{ padding: "1rem", borderRadius: "var(--radius-md)", background: message.includes("correspondent") ? "var(--color-danger-light)" : "var(--color-success-light)", color: message.includes("correspondent") ? "var(--color-danger)" : "var(--color-success)", marginBottom: "1.5rem", fontWeight: 700 }}>{message}</div>}

              <AnimatePresence mode="wait">
                {tab === "profile" && (
                  <motion.form key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={submitProfile}>
                    <h2>Informations personnelles</h2>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                      {profileInput("prenom", "Prénom")}
                      {profileInput("nom", "Nom")}
                    </div>
                    {profileInput("email", "Adresse email", "email")}
                    {role === "medecin" ? (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                        {profileInput("specialite", "Spécialité")}
                        {profileInput("nbrOrdre", "Numéro d'ordre")}
                      </div>
                    ) : (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                        {profileInput("cin", "CIN")}
                        {profileInput("datenaiss", "Date de naissance", "date")}
                      </div>
                    )}
                    <button className="btn-primary" disabled={loading}>Enregistrer le profil</button>
                  </motion.form>
                )}

                {tab === "security" && (
                  <motion.form key="security" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={submitPassword}>
                    <h2>Changer le mot de passe</h2>
                    {[
                      ["currentPassword", "Mot de passe actuel"],
                      ["newPassword", "Nouveau mot de passe"],
                      ["confirmPassword", "Confirmer le mot de passe"],
                    ].map(([name, label]) => (
                      <div key={name} style={{ marginBottom: "1rem" }}>
                        <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: 600 }}>{label}</label>
                        <input type="password" value={passwords[name]} onChange={(event) => setPasswords({ ...passwords, [name]: event.target.value })} style={fieldStyle} required />
                      </div>
                    ))}
                    <button className="btn-primary" disabled={loading}>Mettre à jour le mot de passe</button>
                  </motion.form>
                )}

                {tab === "notifications" && (
                  <motion.form key="notifications" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={submitPreferences}>
                    <h2>Préférences de notification</h2>
                    {[
                      ["analysisResults", "Résultats d'analyses"],
                      ["systemUpdates", "Mises à jour système"],
                    ].map(([name, label]) => (
                      <label key={name} style={{ display: "flex", justifyContent: "space-between", padding: "1rem", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", marginBottom: "1rem" }}>
                        <strong>{label}</strong>
                        <input type="checkbox" checked={preferences[name]} onChange={(event) => setPreferences({ ...preferences, [name]: event.target.checked })} />
                      </label>
                    ))}
                    <button className="btn-primary" disabled={loading}>Enregistrer les préférences</button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SettingsPage;
