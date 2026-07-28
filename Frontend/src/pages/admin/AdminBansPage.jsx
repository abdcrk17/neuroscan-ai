import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Ban, Search, ShieldOff, Trash2, UserX } from "lucide-react";
import { createBan, deleteBan, fetchAllUsers, fetchBans, unban } from "../../Redux/Users/actions";
import Sidebar from "../../layouts/Sidebar";
import Header from "../../layouts/Header";
import "../../styles/dashboard.css";

const fieldStyle = {
  width: "100%",
  padding: "0.75rem",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--color-border)",
};

const AdminBansPage = () => {
  const dispatch = useDispatch();
  const { bans, allUsers, error } = useSelector((state) => state.user);
  const [modal, setModal] = useState(null);
  const [success, setSuccess] = useState("");
  const [ipForm, setIpForm] = useState({ value: "", reason: "" });
  const [userForm, setUserForm] = useState({ value: "", reason: "" });
  const [search, setSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    dispatch(fetchBans());
    dispatch(fetchAllUsers());
  }, [dispatch]);

  const filteredUsers = useMemo(() => {
    const q = search.toLowerCase();
    return allUsers.filter((item) =>
      `${item.prenom || ""} ${item.nom || ""} ${item.email || ""} ${item.role || ""}`
        .toLowerCase()
        .includes(q),
    );
  }, [allUsers, search]);

  const selectedUser = allUsers.find((item) => item._id === userForm.value);

  const showSuccess = (text) => {
    setSuccess(text);
    setTimeout(() => setSuccess(""), 4000);
  };

  const closeModal = () => {
    setModal(null);
    setSearch("");
    setDropdownOpen(false);
  };

  const submitIpBan = async (event) => {
    event.preventDefault();
    const result = await dispatch(createBan({ type: "ip", value: ipForm.value, reason: ipForm.reason }));
    if (result.meta.requestStatus === "fulfilled") {
      setIpForm({ value: "", reason: "" });
      closeModal();
      showSuccess("Adresse IP bannie avec succès.");
    }
  };

  const submitUserBan = async (event) => {
    event.preventDefault();
    const result = await dispatch(createBan({ type: "user", value: userForm.value, reason: userForm.reason }));
    if (result.meta.requestStatus === "fulfilled") {
      setUserForm({ value: "", reason: "" });
      closeModal();
      showSuccess("Utilisateur banni avec succès.");
    }
  };

  const disableBan = async (id) => {
    const result = await dispatch(unban(id));
    if (result.meta.requestStatus === "fulfilled") showSuccess("Accès débloqué avec succès.");
  };

  const removeBan = async (id) => {
    const result = await dispatch(deleteBan(id));
    if (result.meta.requestStatus === "fulfilled") showSuccess("Blocage supprimé avec succès.");
  };

  const chooseUser = (item) => {
    setUserForm({ ...userForm, value: item._id });
    setDropdownOpen(false);
    setSearch("");
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <Header />
        <div className="page-container" style={{ padding: "2rem", maxWidth: 1300, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", alignItems: "center", marginBottom: "1.5rem" }}>
            <div>
              <h1 style={{ margin: 0, color: "var(--color-secondary)" }}>Ban / Unban</h1>
              <p style={{ color: "var(--color-text-muted)" }}>Bloquer une adresse IP ou un utilisateur.</p>
            </div>
            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button className="btn-secondary" onClick={() => setModal("ip")}><ShieldOff size={16} /> IP adresse</button>
              <button className="btn-primary" onClick={() => setModal("user")}><UserX size={16} /> Utilisateur</button>
            </div>
          </div>

          {success && <div style={{ padding: "1rem", borderRadius: "var(--radius-md)", background: "var(--color-success-light)", color: "var(--color-success)", marginBottom: "1rem", fontWeight: 700 }}>{success}</div>}
          {error && <div className="login-error">{error}</div>}

          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead><tr style={{ background: "linear-gradient(90deg, var(--color-primary), var(--color-secondary))", color: "white" }}><th>Type</th><th>Valeur</th><th>Raison</th><th>Statut</th><th>Date</th><th>Actions</th></tr></thead>
                <tbody>
                  {bans.map((item) => (
                    <tr key={item._id}>
                      <td>{item.type}</td>
                      <td>{item.value}</td>
                      <td>{item.reason || "-"}</td>
                      <td>{item.active ? "Actif" : "Désactivé"}</td>
                      <td>{item.createdAt ? new Date(item.createdAt).toLocaleString("fr-FR") : "-"}</td>
                      <td style={{ display: "flex", gap: "0.5rem" }}>
                        {item.active && (
                          <button className="btn-secondary" onClick={() => setConfirmAction({ title: "Débloquer accès", message: `Débloquer ${item.value} ?`, confirmLabel: "Unban", onConfirm: () => disableBan(item._id) })}>
                            Unban
                          </button>
                        )}
                        <button className="btn-secondary" style={{ color: "var(--color-danger)" }} onClick={() => setConfirmAction({ title: "Supprimer blocage", message: `Supprimer définitivement le blocage ${item.value} ?`, confirmLabel: "Supprimer", danger: true, onConfirm: () => removeBan(item._id) })}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {bans.length === 0 && <div style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-muted)" }}>Aucun blocage trouvé.</div>}
            </div>
          </div>
        </div>
      </main>

      {modal === "ip" && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
          <form onSubmit={submitIpBan} className="card" style={{ width: "min(520px, 100%)", padding: "2rem" }}>
            <h2>Bannir une adresse IP</h2>
            <label style={{ display: "block", marginBottom: "0.45rem", fontWeight: 600 }}>Adresse IP</label>
            <input value={ipForm.value} onChange={(event) => setIpForm({ ...ipForm, value: event.target.value })} style={fieldStyle} placeholder="Ex. 127.0.0.1" required />
            <label style={{ display: "block", margin: "1rem 0 0.45rem", fontWeight: 600 }}>Raison</label>
            <textarea value={ipForm.reason} onChange={(event) => setIpForm({ ...ipForm, reason: event.target.value })} style={{ ...fieldStyle, minHeight: 90 }} />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1.5rem" }}>
              <button type="button" className="btn-secondary" onClick={closeModal}>Annuler</button>
              <button className="btn-primary"><Ban size={16} /> Ban</button>
            </div>
          </form>
        </div>
      )}

      {modal === "user" && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
          <form onSubmit={submitUserBan} className="card" style={{ width: "min(680px, 100%)", maxHeight: "88vh", overflowY: "auto", padding: "2rem" }}>
            <h2>Bannir un utilisateur</h2>
            <label style={{ display: "block", marginBottom: "0.45rem", fontWeight: 600 }}>Utilisateur</label>
            <div style={{ position: "relative" }}>
              <button type="button" onClick={() => setDropdownOpen((value) => !value)} style={{ ...fieldStyle, background: "white", textAlign: "left", cursor: "pointer" }}>
                {selectedUser
                  ? `${selectedUser.prenom || ""} ${selectedUser.nom || ""} - ${selectedUser.email} (${selectedUser.role})`
                  : "Sélectionner un utilisateur"}
              </button>
              {dropdownOpen && (
                <div style={{ position: "absolute", top: "calc(100% + 0.35rem)", left: 0, right: 0, background: "white", border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", boxShadow: "0 18px 40px rgba(15, 23, 42, 0.16)", zIndex: 20, padding: "0.75rem" }}>
                  <div className="input-with-icon" style={{ marginBottom: "0.75rem" }}>
                    <Search size={18} className="input-icon" />
                    <input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher dans la liste..." style={{ ...fieldStyle, paddingLeft: "2.5rem" }} />
                  </div>
                  <div style={{ maxHeight: 150, overflowY: "auto", display: "grid", gap: "0.35rem" }}>
                    {filteredUsers.map((item) => (
                      <button type="button" key={`${item.role}-${item._id}`} onClick={() => chooseUser(item)} style={{ border: "none", background: item._id === userForm.value ? "var(--color-primary-light)" : "transparent", borderRadius: "var(--radius-sm)", padding: "0.7rem", textAlign: "left", cursor: "pointer" }}>
                        <strong>{item.prenom} {item.nom}</strong>
                        <div style={{ color: "var(--color-text-muted)", fontSize: "0.85rem" }}>{item.email} · {item.role}</div>
                      </button>
                    ))}
                    {filteredUsers.length === 0 && <div style={{ padding: "1rem", color: "var(--color-text-muted)", textAlign: "center" }}>Aucun utilisateur trouvé.</div>}
                  </div>
                </div>
              )}
            </div>
            <label style={{ display: "block", margin: "1rem 0 0.45rem", fontWeight: 600 }}>Raison</label>
            <textarea value={userForm.reason} onChange={(event) => setUserForm({ ...userForm, reason: event.target.value })} style={{ ...fieldStyle, minHeight: 90 }} />
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1.5rem" }}>
              <button type="button" className="btn-secondary" onClick={closeModal}>Annuler</button>
              <button className="btn-primary"><Ban size={16} /> Ban</button>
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

export default AdminBansPage;
