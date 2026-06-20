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
  transition: "border-color 0.2s, box-shadow 0.2s",
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

const tabVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, x: 20, transition: { duration: 0.2 } },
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

  const profileInput = (name, label, type = "text", placeholder = "") => (
    <div style={{ marginBottom: "1.25rem" }}>
      <label htmlFor={name} style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500, color: "var(--color-text)" }}>{label}</label>
      <input id={name} type={type} value={profile[name] ?? ""} placeholder={placeholder}
        onChange={(event) => setProfile({ ...profile, [name]: event.target.value })}
        style={fieldStyle} required={["prenom", "nom", "email"].includes(name)} />
    </div>
  );

  const tabButton = (name, label, Icon) => (
    <motion.button type="button" onClick={() => { setTab(name); setMessage(""); }}
      whileHover={{ scale: 1.02, x: 5 }}
      whileTap={{ scale: 0.98 }}
      style={{
        display: "flex", gap: "0.75rem", alignItems: "center", width: "100%",
        padding: "0.85rem 1rem", borderRadius: "var(--radius-sm)", border: "none", cursor: "pointer",
        background: tab === name ? "var(--color-primary-light)" : "transparent",
        color: tab === name ? "var(--color-primary)" : "var(--color-text)", fontWeight: tab === name ? 600 : 500,
        transition: "background 0.2s",
      }}>
      <Icon size={18} /> {label}
    </motion.button>
  );

  return (
    <div className="dashboard-layout">
      {role === "medecin" ? <Sidebar /> : <ClientSidebar />}
      <main className="dashboard-main">
        <Header />
        <motion.div 
          className="page-container" 
          style={{ padding: "2rem", maxWidth: 950, margin: "0 auto" }}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants}>
            <h1 style={{ fontSize: "1.75rem", margin: 0 }}>Paramètres du compte</h1>
            <p style={{ color: "var(--color-text-muted)", marginBottom: "2rem", marginTop: "0.5rem" }}>
              Gérez vos informations personnelles et vos préférences de sécurité.
            </p>
          </motion.div>
          
          <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", alignItems: "flex-start" }}>
            <motion.div variants={itemVariants} className="card" style={{ width: 260, padding: "0.75rem" }}>
              {tabButton("profile", "Mon profil", User)}
              {tabButton("security", "Sécurité", Lock)}
              {tabButton("notifications", "Notifications", Bell)}
            </motion.div>
            
            <motion.div variants={itemVariants} className="card" style={{ padding: "2rem", flex: 1, minWidth: 320, overflow: "hidden" }}>
              {error && <div className="login-error">{error}</div>}
              {message && <div style={{ padding: "1rem", borderRadius: "var(--radius-md)", background: message.includes("correspondent") ? "var(--color-danger-light)" : "var(--color-success-light)", color: message.includes("correspondent") ? "var(--color-danger)" : "var(--color-success)", marginBottom: "1.5rem", fontWeight: 500, display: "flex", alignItems: "center", gap: "0.5rem" }}>{message}</div>}

              <AnimatePresence mode="wait">
                {tab === "profile" && (
                  <motion.form key="profile" variants={tabVariants} initial="hidden" animate="visible" exit="exit" onSubmit={submitProfile}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "2rem", color: "var(--color-secondary)", borderBottom: "1px solid var(--color-border)", paddingBottom: "1rem" }}>
                      <div style={{ background: "var(--color-background)", padding: "0.5rem", borderRadius: "50%" }}><User size={24} /></div>
                      <h2 style={{ margin: 0 }}>Informations personnelles</h2>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                      {profileInput("prenom", "Prénom", "text", "Ex. Youssef")}
                      {profileInput("nom", "Nom", "text", "Ex. Khaddi")}
                    </div>
                    {profileInput("email", "Adresse email", "email", "nom@exemple.com")}
                    {role === "medecin" ? (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                        {profileInput("specialite", "Spécialité", "text", "Ex. Neurologie")}
                        {profileInput("nbrOrdre", "Numéro d'ordre", "text", "Ex. MED-12345")}
                      </div>
                    ) : (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                        {profileInput("cin", "CIN", "text", "Ex. AB123456")}
                        {profileInput("datenaiss", "Date de naissance", "date")}
                      </div>
                    )}
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-primary" style={{ marginTop: "1rem" }} disabled={loading}>{loading ? "Enregistrement..." : "Enregistrer le profil"}</motion.button>
                  </motion.form>
                )}

                {tab === "security" && (
                  <motion.form key="security" variants={tabVariants} initial="hidden" animate="visible" exit="exit" onSubmit={submitPassword}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "2rem", color: "var(--color-secondary)", borderBottom: "1px solid var(--color-border)", paddingBottom: "1rem" }}>
                      <div style={{ background: "var(--color-background)", padding: "0.5rem", borderRadius: "50%" }}><Lock size={24} /></div>
                      <h2 style={{ margin: 0 }}>Changer le mot de passe</h2>
                    </div>
                    {[
                      ["currentPassword", "Mot de passe actuel", "Votre mot de passe actuel"],
                      ["newPassword", "Nouveau mot de passe", "8 caractères minimum"],
                      ["confirmPassword", "Confirmer le mot de passe", "Répétez le nouveau mot de passe"],
                    ].map(([name, label, placeholder]) => (
                      <div key={name} style={{ marginBottom: "1.5rem" }}>
                        <label htmlFor={name} style={{ display: "block", marginBottom: "0.5rem", fontWeight: 500 }}>{label}</label>
                        <input id={name} type="password" value={passwords[name]} placeholder={placeholder}
                          onChange={(event) => setPasswords({ ...passwords, [name]: event.target.value })}
                          style={fieldStyle} required minLength={name === "currentPassword" ? undefined : 8} />
                      </div>
                    ))}
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-primary" disabled={loading}>Mettre à jour le mot de passe</motion.button>
                  </motion.form>
                )}

                {tab === "notifications" && (
                  <motion.form key="notifications" variants={tabVariants} initial="hidden" animate="visible" exit="exit" onSubmit={submitPreferences}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "2rem", color: "var(--color-secondary)", borderBottom: "1px solid var(--color-border)", paddingBottom: "1rem" }}>
                      <div style={{ background: "var(--color-background)", padding: "0.5rem", borderRadius: "50%" }}><Bell size={24} /></div>
                      <h2 style={{ margin: 0 }}>Préférences de notification</h2>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      {[
                        ["analysisResults", "Résultats d'analyses", "Recevoir une alerte lorsqu'un résultat d'IRM est prêt ou validé par le praticien."],
                        ["systemUpdates", "Mises à jour système", "Être informé des nouveautés et maintenances de Neuroscan AI."],
                      ].map(([name, label, description]) => (
                        <motion.label whileHover={{ backgroundColor: "var(--color-background)" }} key={name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "2rem", padding: "1.25rem", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", cursor: "pointer", transition: "background 0.2s" }}>
                          <div>
                            <strong style={{ display: "block", marginBottom: "0.25rem", color: "var(--color-secondary)" }}>{label}</strong>
                            <small style={{ color: "var(--color-text-muted)", fontSize: "0.85rem" }}>{description}</small>
                          </div>
                          <input type="checkbox" checked={preferences[name]}
                            style={{ width: 20, height: 20, accentColor: "var(--color-primary)", cursor: "pointer" }}
                            onChange={(event) => setPreferences({ ...preferences, [name]: event.target.checked })} />
                        </motion.label>
                      ))}
                    </div>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="btn-primary" style={{ marginTop: "2rem" }} disabled={loading}>Enregistrer les préférences</motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default SettingsPage;
