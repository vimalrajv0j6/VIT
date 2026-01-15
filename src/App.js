import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { QueueProvider } from "./context/QueueContext";
import { BedProvider } from "./context/BedContext";
import { InventoryProvider } from "./context/InventoryContext";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

/* PAGES */
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import QueueStatus from "./pages/QueueStatus";
import DoctorDashboard from "./pages/DoctorDashboard";
import PatientRegister from "./pages/PatientRegister";
import BedManagement from "./pages/BedManagement";
import Inventory from "./pages/Inventory";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

function App() {
  return (
    <AuthProvider>
      <QueueProvider>
        <BedProvider>
          <InventoryProvider>
            <Router>
              <Routes>

                {/* LOGIN */}
                <Route path="/login" element={<Login />} />

                {/* DASHBOARD */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Dashboard />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/queue"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <QueueStatus />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/doctors"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <DoctorDashboard />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/register-patient"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <PatientRegister />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/beds"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <BedManagement />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/inventory"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Inventory />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/reports"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Reports />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute>
                      <Layout>
                        <Settings />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                {/* DEFAULT */}
                <Route path="*" element={<Navigate to="/login" />} />

              </Routes>
            </Router>
          </InventoryProvider>
        </BedProvider>
      </QueueProvider>
    </AuthProvider>
  );
}

export default App;
