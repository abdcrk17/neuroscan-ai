import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchLogs } from "../../Redux/Users/actions";
import Sidebar from "../../layouts/Sidebar";
import Header from "../../layouts/Header";
import "../../styles/dashboard.css";

const AdminLogsPage = () => {
  const dispatch = useDispatch();
  const { logs } = useSelector((state) => state.user);

  useEffect(() => {
    dispatch(fetchLogs());
  }, [dispatch]);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <Header />
        <div className="page-container" style={{ padding: "2rem", maxWidth: 1400, margin: "0 auto" }}>
          <div style={{ marginBottom: "1.5rem" }}>
            <h1 style={{ margin: 0, color: "var(--color-secondary)" }}>Logs d'activité</h1>
            <p style={{ color: "var(--color-text-muted)" }}>Suivi des connexions, exports, consultations et actions sensibles.</p>
          </div>
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr style={{ background: "linear-gradient(90deg, var(--color-primary), var(--color-secondary))", color: "white" }}>
                    <th>Date</th>
                    <th>Utilisateur</th>
                    <th>IP</th>
                    <th>Action</th>
                    <th>Page</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((item) => (
                    <tr key={item._id}>
                      <td>{item.createdAt ? new Date(item.createdAt).toLocaleString("fr-FR") : "-"}</td>
                      <td>{item.name || item.email || item.role || "Visiteur"}</td>
                      <td>{item.ip || "-"}</td>
                      <td><strong>{item.action}</strong></td>
                      <td>{item.path || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {logs.length === 0 && <div style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-muted)" }}>Aucun log trouvé.</div>}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLogsPage;
