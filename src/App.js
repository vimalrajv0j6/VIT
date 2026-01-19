import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { QueueProvider } from "./context/QueueContext";
import { BedProvider } from "./context/BedContext";
import { InventoryProvider } from "./context/InventoryContext";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import QueueStatus from "./pages/QueueStatus";
import DoctorDashboard from "./pages/DoctorDashboard";
import PatientRegister from "./pages/PatientRegister";
import BedManagement from "./pages/BedManagement";
import Inventory from "./pages/Inventory";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

import UserRegister from "./pages/UserRegister";
import UserDashboard from "./pages/UserDashboard";

function App() {
  return (
    <AuthProvider>
      <QueueProvider>
        <BedProvider>
          <InventoryProvider>
            <BrowserRouter>
              <Routes>

                {/* LOGIN */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<UserRegister />} />

                {/* USER DASHBOARD */}
                <Route
                  path="/user/dashboard"
                  element={
                    <ProtectedRoute allowedUserType="user">
                      <UserDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* HOSPITAL DASHBOARD */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute allowedUserType="hospital">
                      <Layout>
                        <Dashboard />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/queue"
                  element={
                    <ProtectedRoute allowedUserType="hospital">
                      <Layout>
                        <QueueStatus />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/doctors"
                  element={
                    <ProtectedRoute allowedUserType="hospital">
                      <Layout>
                        <DoctorDashboard />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/register-patient"
                  element={
                    <ProtectedRoute allowedUserType="hospital">
                      <Layout>
                        <PatientRegister />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/beds"
                  element={
                    <ProtectedRoute allowedUserType="hospital">
                      <Layout>
                        <BedManagement />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/inventory"
                  element={
                    <ProtectedRoute allowedUserType="hospital">
                      <Layout>
                        <Inventory />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/reports"
                  element={
                    <ProtectedRoute allowedUserType="hospital">
                      <Layout>
                        <Reports />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                <Route
                  path="/settings"
                  element={
                    <ProtectedRoute allowedUserType="hospital">
                      <Layout>
                        <Settings />
                      </Layout>
                    </ProtectedRoute>
                  }
                />

                {/* DEFAULT */}
                <Route path="*" element={<Navigate to="/login" />} />

              </Routes>
            </BrowserRouter>
          </InventoryProvider>
        </BedProvider>
      </QueueProvider>
    </AuthProvider>
  );
}

export default App;
