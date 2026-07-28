import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { restoreSession } from './Redux/Users/actions';

// Import Pages
import LandingPage from './pages/shared/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import UploadPage from './pages/doctor/UploadPage';
import ResultsPage from './pages/doctor/ResultsPage';
import Dashboard from './pages/doctor/Dashboard';
import ClientDashboard from './pages/patient/ClientDashboard';
import ProtectedRoute from './layouts/ProtectedRoute';
import SignupPage from './pages/auth/SignupPage';
import HistoryPage from './pages/shared/HistoryPage';
import SettingsPage from './pages/shared/SettingsPage';
import ClassesPage from './pages/doctor/ClassesPage';
import PatientProfilePage from './pages/shared/PatientProfilePage';
import AdminLogsPage from './pages/admin/AdminLogsPage';
import AdminBansPage from './pages/admin/AdminBansPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    if (localStorage.getItem('isAuthenticated') === 'true') {
      dispatch(restoreSession());
    }
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public / Generic Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<SignupPage />} />
        
        {/* Clinical Application Routes (Protected) */}
        <Route path="/upload" element={
          <ProtectedRoute role="medecin">
            <UploadPage />
          </ProtectedRoute>
        } />
        <Route path="/classes" element={
          <ProtectedRoute role="medecin">
            <ClassesPage />
          </ProtectedRoute>
        } />
        <Route path="/results/:id" element={
          <ProtectedRoute>
            <ResultsPage />
          </ProtectedRoute>
        } />
        
        {/* Staff Dashboard (Protected) */}
        <Route path="/dashboard" element={
          <ProtectedRoute role="medecin">
            <Dashboard />
          </ProtectedRoute>
        } />

        {/* Client/Patient Dashboard (Protected) */}
        <Route path="/dashboard-client" element={
          <ProtectedRoute role="patient">
            <ClientDashboard />
          </ProtectedRoute>
        } />

        {/* Generic Protected Routes (History, Settings) */}
        <Route path="/history" element={
          <ProtectedRoute>
            <HistoryPage />
          </ProtectedRoute>
        } />
        <Route path="/patients/:patientId" element={
          <ProtectedRoute>
            <PatientProfilePage />
          </ProtectedRoute>
        } />
        <Route path="/admin/logs" element={
          <ProtectedRoute role="medecin">
            <AdminLogsPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/bans" element={
          <ProtectedRoute role="medecin">
            <AdminBansPage />
          </ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute role="medecin">
            <AdminUsersPage />
          </ProtectedRoute>
        } />
        <Route path="/settings" element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
