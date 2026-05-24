import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public / Generic Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<SignupPage />} />
        
        {/* Clinical Application Routes (Protected) */}
        <Route path="/upload" element={
          <ProtectedRoute>
            <UploadPage />
          </ProtectedRoute>
        } />
        <Route path="/results/:id" element={
          <ProtectedRoute>
            <ResultsPage />
          </ProtectedRoute>
        } />
        
        {/* Staff Dashboard (Protected) */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />

        {/* Client/Patient Dashboard (Protected) */}
        <Route path="/dashboard-client" element={
          <ProtectedRoute>
            <ClientDashboard />
          </ProtectedRoute>
        } />

        {/* Generic Protected Routes (History, Settings) */}
        <Route path="/history" element={
          <ProtectedRoute>
            <HistoryPage />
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
