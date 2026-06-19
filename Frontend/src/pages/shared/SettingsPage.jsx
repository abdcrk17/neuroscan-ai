import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Bell, Lock, User } from "lucide-react";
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
  const [passwords, setPasswords] = useState({
    currentPassword: "", newPassword: "", confirmPassword: "",
  });
  const [preferences, setPreferences] = useState({
    analysisResults: true, systemUpdates: false,
  });

  useEffect(() => {
    if (!user) return;
    setProfile({
      prenom: user.prenom || "", nom: user.nom || "", email: user.email || "",
      specialite: user.specialite || "", nbrOrdre: user.nbrOrdre || "",
      cin: user.cin || "", datenaiss: user.datenaiss || "", age: user.age || "",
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
    if (result.meta.requestStatus === "fulfilled") setMessage("Profil mis à jour.");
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
      setMessage("Mot de passe mis à jour.");
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    }
  };

  const submitPreferences = async (event) => {
    event.preventDefault();
    setMessage("");
    const result = await dispatch(updatePreferences(preferences));
    if (result.meta.requestStatus === "fulfilled") setMessage("Préférences enregistrées.");
  };

  const profileInput = (name, label, type = "text", placeholder = "") => (
    <div style={{ marginBottom: "1.25rem" }}>
      <label htmlFor={name} style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>{label}</label>
      <input id={name} type={type} value={profile[name] ?? ""} placeholder={placeholder}
        onChange={(event) => setProfile({ ...profile, [name]: event.target.value })}
        style={fieldStyle} required={["prenom", "nom", "email"].includes(name)} />
    </div>
  );

  const tabButton = (name, label, Icon) => (
    <button type="button" onClick={() => { setTab(name); setMessage(""); }}
      style={{
        display: "flex", gap: "0.75rem", alignItems: "center", width: "100%",
        padding: "0.75rem 1rem", borderRadius: "var(--radius-sm)",
        background: tab === name ? "rgba(14,165,233,.1)" : "transparent",
        color: tab === name ? "var(--color-primary)" : "inherit", fontWeight: 600,
      }}>
      <Icon size={18} /> {label}
    </button>
  );

  return (
    <div className="dashboard-layout">
      {role === "medecin" ? <Sidebar /> : <ClientSidebar />}
      <main className="dashboard-main">
        <Header />
        <div className="page-container" style={{ padding: "2rem", maxWidth: 950 }}>
          <h1>Paramètres du compte</h1>
          <p style={{ color: "var(--color-text-muted)", marginBottom: "2rem" }}>
            Vos modifications sont enregistrées dans votre compte.
          </p>
          <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
            <div className="card" style={{ width: 240, padding: "0.5rem", alignSelf: "flex-start" }}>
              {tabButton("profile", "Mon profil", User)}
              {tabButton("security", "Sécurité", Lock)}
              {tabButton("notifications", "Notifications", Bell)}
            </div>
            <div className="card" style={{ padding: "2rem", flex: 1, minWidth: 320 }}>
              {error && <div className="login-error">{error}</div>}
              {message && <p style={{ color: message.includes("correspondent") ? "var(--color-danger)" : "var(--color-success)", marginBottom: "1rem" }}>{message}</p>}

              {tab === "profile" && (
                <form onSubmit={submitProfile}>
                  <h2 style={{ marginBottom: "1.5rem" }}><User size={20} /> Informations personnelles</h2>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    {profileInput("prenom", "Prénom", "text", "Ex. Youssef")}
                    {profileInput("nom", "Nom", "text", "Ex. Khaddi")}
                  </div>
                  {profileInput("email", "Adresse email", "email", "nom@exemple.com")}
                  {role === "medecin" ? (
                    <>
                      {profileInput("specialite", "Spécialité", "text", "Ex. Neurologie")}
                      {profileInput("nbrOrdre", "Numéro d'ordre", "text", "Ex. MED-12345")}
                    </>
                  ) : (
                    <>
                      {profileInput("cin", "CIN", "text", "Ex. AB123456")}
                      {profileInput("datenaiss", "Date de naissance", "date")}
                    </>
                  )}
                  <button className="btn-primary" disabled={loading}>{loading ? "Enregistrement..." : "Enregistrer le profil"}</button>
                </form>
              )}

              {tab === "security" && (
                <form onSubmit={submitPassword}>
                  <h2 style={{ marginBottom: "1.5rem" }}><Lock size={20} /> Changer le mot de passe</h2>
                  {[
                    ["currentPassword", "Mot de passe actuel", "Votre mot de passe actuel"],
                    ["newPassword", "Nouveau mot de passe", "8 caractères minimum"],
                    ["confirmPassword", "Confirmer le mot de passe", "Répétez le nouveau mot de passe"],
                  ].map(([name, label, placeholder]) => (
                    <div key={name} style={{ marginBottom: "1.25rem" }}>
                      <label htmlFor={name} style={{ display: "block", marginBottom: "0.5rem" }}>{label}</label>
                      <input id={name} type="password" value={passwords[name]} placeholder={placeholder}
                        onChange={(event) => setPasswords({ ...passwords, [name]: event.target.value })}
                        style={fieldStyle} required minLength={name === "currentPassword" ? undefined : 8} />
                    </div>
                  ))}
                  <button className="btn-primary" disabled={loading}>Mettre à jour le mot de passe</button>
                </form>
              )}

              {tab === "notifications" && (
                <form onSubmit={submitPreferences}>
                  <h2 style={{ marginBottom: "1.5rem" }}><Bell size={20} /> Préférences</h2>
                  {[
                    ["analysisResults", "Résultats d'analyses", "Recevoir une alerte lorsqu'un résultat est disponible."],
                    ["systemUpdates", "Mises à jour système", "Recevoir les nouveautés de Neuroscan AI."],
                  ].map(([name, label, description]) => (
                    <label key={name} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", padding: "1rem 0", borderBottom: "1px solid var(--color-border)" }}>
                      <span><strong>{label}</strong><small style={{ display: "block", color: "var(--color-text-muted)" }}>{description}</small></span>
                      <input type="checkbox" checked={preferences[name]}
                        onChange={(event) => setPreferences({ ...preferences, [name]: event.target.checked })} />
                    </label>
                  ))}
                  <button className="btn-primary" style={{ marginTop: "1.5rem" }} disabled={loading}>Enregistrer les préférences</button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default SettingsPage;
