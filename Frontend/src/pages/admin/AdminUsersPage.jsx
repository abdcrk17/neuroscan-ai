import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Edit, Plus, Recycle, Search, Trash2 } from "lucide-react";
import {
  createManagedUser,
  deleteManagedUser,
  fetchAllUsers,
  resetManagedPassword,
  updateManagedUser,
} from "../../Redux/Users/actions";
import Sidebar from "../../layouts/Sidebar";
import Header from "../../layouts/Header";
import "../../styles/dashboard.css";

const fieldStyle = {
  width: "100%",
  padding: "0.75rem",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--color-border)",
};

const emptyUser = {
  role: "patient",
  nom: "",
  prenom: "",
  email: "",
  password: "123456",
  age: "",
  cin: "",
  datenaiss: "",
  specialite: "",
  nbrOrdre: "",
};

const AdminUsersPage = () => {
  const dispatch = useDispatch();
  const { allUsers, error } = useSelector((state) => state.user);
  const [search, setSearch] = useState("");
  const [modalUser, setModalUser] = useState(null);
  const [success, setSuccess] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    dispatch(fetchAllUsers());
  }, [dispatch]);

  const filteredUsers = useMemo(() => {
    const q = search.toLowerCase();
    return allUsers.filter((item) =>
      `${item.nom || ""} ${item.prenom || ""} ${item.email || ""} ${item.role || ""} ${item.cin || ""} ${item.nbrOrdre || ""}`
        .toLowerCase()
        .includes(q),
    );
  }, [allUsers, search]);

  const managedInput = (name, label, type = "text") => (
    <div>
      <label style={{ display: "block", marginBottom: "0.45rem", fontWeight: 600 }}>{label}</label>
      <input type={type} value={modalUser?.[name] ?? ""} onChange={(event) => setModalUser({ ...modalUser, [name]: event.target.value })} style={fieldStyle} required={["nom", "prenom", "email"].includes(name)} />
    </div>
  );

  const submitManagedUser = async (event) => {
    event.preventDefault();
    const action = modalUser._id
      ? updateManagedUser({ id: modalUser._id, values: modalUser })
      : createManagedUser(modalUser);
    const result = await dispatch(action);
    if (result.meta.requestStatus === "fulfilled") {
      setSuccess(modalUser._id ? "Utilisateur modifié avec succès." : "Utilisateur ajouté avec succès.");
      setModalUser(null);
      setTimeout(() => setSuccess(""), 4000);
    }
  };

  const deleteUser = async (item) => {
    const result = await dispatch(deleteManagedUser({ id: item._id, role: item.role }));
    if (result.meta.requestStatus === "fulfilled") {
      setSuccess("Utilisateur supprimé avec succès.");
      setTimeout(() => setSuccess(""), 4000);
    }
  };

  const resetPassword = async (item) => {
    const result = await dispatch(resetManagedPassword({ id: item._id, role: item.role }));
    if (result.meta.requestStatus === "fulfilled") {
      setSuccess("Mot de passe réinitialisé à 123456.");
      setTimeout(() => setSuccess(""), 4000);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <Header />
        <div className="page-container" style={{ padding: "2rem", maxWidth: 1400, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
            <div>
              <h1 style={{ margin: 0, color: "var(--color-secondary)" }}>Utilisateurs</h1>
              <p style={{ color: "var(--color-text-muted)" }}>Créer, modifier, supprimer ou réinitialiser les accès.</p>
            </div>
            <button className="btn-primary" onClick={() => setModalUser(emptyUser)}><Plus size={16} /> Ajouter</button>
          </div>
          {success && <div style={{ padding: "1rem", borderRadius: "var(--radius-md)", background: "var(--color-success-light)", color: "var(--color-success)", marginBottom: "1rem", fontWeight: 700 }}>{success}</div>}
          {error && <div className="login-error">{error}</div>}
          <div className="card" style={{ padding: "1.25rem", marginBottom: "1rem" }}>
            <div className="input-with-icon">
              <Search size={18} className="input-icon" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher par nom, email, rôle, CIN..." style={{ ...fieldStyle, paddingLeft: "2.5rem" }} />
            </div>
          </div>
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead><tr style={{ background: "linear-gradient(90deg, var(--color-primary), var(--color-secondary))", color: "white" }}><th>Nom</th><th>Email</th><th>Rôle</th><th>CIN / Ordre</th><th>Actions</th></tr></thead>
                <tbody>
                  {filteredUsers.map((item) => (
                    <tr key={`${item.role}-${item._id}`}>
                      <td>{item.prenom} {item.nom}</td>
                      <td>{item.email}</td>
                      <td>{item.role}</td>
                      <td>{item.cin || item.nbrOrdre || "-"}</td>
                      <td style={{ display: "flex", gap: "0.5rem" }}>
                        <button className="btn-secondary" title="Modifier" onClick={() => setModalUser(item)}><Edit size={16} /></button>
                        <button className="btn-secondary" title="Reset password" onClick={() => setConfirmAction({ title: "Réinitialiser le mot de passe", message: `Réinitialiser le mot de passe de ${item.prenom || ""} ${item.nom || ""} à 123456 ?`, confirmLabel: "Réinitialiser", onConfirm: () => resetPassword(item) })}><Recycle size={16} /></button>
                        <button className="btn-secondary" title="Supprimer" style={{ color: "var(--color-danger)" }} onClick={() => setConfirmAction({ title: "Supprimer utilisateur", message: `Supprimer ${item.prenom || ""} ${item.nom || ""} ?`, confirmLabel: "Supprimer", danger: true, onConfirm: () => deleteUser(item) })}><Trash2 size={16} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredUsers.length === 0 && <div style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-muted)" }}>Aucun utilisateur trouvé.</div>}
            </div>
          </div>
        </div>
      </main>

      {modalUser && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
          <form onSubmit={submitManagedUser} className="card" style={{ width: "min(720px, 100%)", padding: "2rem" }}>
            <h2>{modalUser._id ? "Modifier utilisateur" : "Ajouter utilisateur"}</h2>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
              <div>
                <label style={{ display: "block", marginBottom: "0.45rem", fontWeight: 600 }}>Rôle</label>
                <select value={modalUser.role} onChange={(event) => setModalUser({ ...modalUser, role: event.target.value })} style={fieldStyle}>
                  <option value="patient">Patient</option>
                  <option value="medecin">Médecin</option>
                </select>
              </div>
              {!modalUser._id && managedInput("password", "Mot de passe", "text")}
              {managedInput("prenom", "Prénom")}
              {managedInput("nom", "Nom")}
              {managedInput("email", "Email", "email")}
              {modalUser.role === "medecin" ? (
                <>
                  {managedInput("specialite", "Spécialité")}
                  {managedInput("nbrOrdre", "Numéro d'ordre")}
                </>
              ) : (
                <>
                  {managedInput("cin", "CIN")}
                  {managedInput("age", "Âge", "number")}
                  {managedInput("datenaiss", "Date de naissance", "date")}
                </>
              )}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1.5rem" }}>
              <button type="button" className="btn-secondary" onClick={() => setModalUser(null)}>Annuler</button>
              <button className="btn-primary">Enregistrer</button>
            </div>
          </form>
        </div>
      )}

      {confirmAction && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1100, padding: "1rem" }}>
          <div className="card" style={{ width: "min(460px, 100%)", padding: "2rem" }}>
            <h2 style={{ marginTop: 0 }}>{confirmAction.title}</h2>
            <p style={{ color: "var(--color-text-muted)", lineHeight: 1.6 }}>{confirmAction.message}</p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1.5rem" }}>
              <button className="btn-secondary" onClick={() => setConfirmAction(null)}>Annuler</button>
              <button
                className={confirmAction.danger ? "btn-danger" : "btn-primary"}
                onClick={async () => {
                  await confirmAction.onConfirm();
                  setConfirmAction(null);
                }}
              >
                {confirmAction.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsersPage;
