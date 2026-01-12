// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import PatientRegister from './pages/PatientRegister';
import QueueStatus from './pages/QueueStatus';
import DoctorDashboard from './pages/DoctorDashboard';
import BedManagement from './pages/BedManagement';
import Inventory from './pages/Inventory';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Route */}
          <Route path="/login" element={<Login />} />
          
          {/* Protected Routes with Layout */}
          
          {/* Dashboard */}
          <Route path="/" element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } />
          
          {/* Patient Management */}
          <Route path="/register-patient" element={
            <ProtectedRoute>
              <Layout>
                <PatientRegister />
              </Layout>
            </ProtectedRoute>
          } />
          
          {/* Queue Management */}
          <Route path="/queue" element={
            <ProtectedRoute>
              <Layout>
                <QueueStatus />
              </Layout>
            </ProtectedRoute>
          } />
          
          {/* Doctor Management */}
          <Route path="/doctors" element={
            <ProtectedRoute>
              <Layout>
                <DoctorDashboard />
              </Layout>
            </ProtectedRoute>
          } />
          
          {/* Bed Management */}
          <Route path="/beds" element={
            <ProtectedRoute>
              <Layout>
                <BedManagement />
              </Layout>
            </ProtectedRoute>
          } />
          
          {/* Inventory Management */}
          <Route path="/inventory" element={
            <ProtectedRoute>
              <Layout>
                <Inventory />
              </Layout>
            </ProtectedRoute>
          } />
          
          {/* Reports & Analytics */}
          <Route path="/reports" element={
            <ProtectedRoute>
              <Layout>
                <Reports />
              </Layout>
            </ProtectedRoute>
          } />
          
          {/* Settings */}
          <Route path="/settings" element={
            <ProtectedRoute>
              <Layout>
                <Settings />
              </Layout>
            </ProtectedRoute>
          } />
          
          {/* Redirect unknown routes to dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;