// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

/* ================= HOSPITAL USERS ================= */

const HOSPITAL_USERS = [
  { username: "admin", password: "1234", role: "admin", userType: "hospital", name: "Admin" },
  { username: "reception", password: "1234", role: "reception", userType: "hospital", name: "Reception" },

  // 11 DOCTORS
  { username: "drarun", password: "1234", role: "doctor", userType: "hospital", doctorName: "Dr. Arun Kumar", name: "Dr. Arun Kumar" },
  { username: "drpriya", password: "1234", role: "doctor", userType: "hospital", doctorName: "Dr. Priya Sharma", name: "Dr. Priya Sharma" },
  { username: "drramesh", password: "1234", role: "doctor", userType: "hospital", doctorName: "Dr. Ramesh Iyer", name: "Dr. Ramesh Iyer" },
  { username: "drsneha", password: "1234", role: "doctor", userType: "hospital", doctorName: "Dr. Sneha Reddy", name: "Dr. Sneha Reddy" },
  { username: "drvikram", password: "1234", role: "doctor", userType: "hospital", doctorName: "Dr. Vikram Singh", name: "Dr. Vikram Singh" },
  { username: "dranjali", password: "1234", role: "doctor", userType: "hospital", doctorName: "Dr. Anjali Mehta", name: "Dr. Anjali Mehta" },
  { username: "drkarthik", password: "1234", role: "doctor", userType: "hospital", doctorName: "Dr. Karthik Raj", name: "Dr. Karthik Raj" },
  { username: "drneha", password: "1234", role: "doctor", userType: "hospital", doctorName: "Dr. Neha Patel", name: "Dr. Neha Patel" },
  { username: "drsuresh", password: "1234", role: "doctor", userType: "hospital", doctorName: "Dr. Suresh Rao", name: "Dr. Suresh Rao" },
  { username: "drdivya", password: "1234", role: "doctor", userType: "hospital", doctorName: "Dr. Divya Nair", name: "Dr. Divya Nair" },
  { username: "drsharma", password: "1234", role: "doctor", userType: "hospital", doctorName: "Dr. Sharma", name: "Dr. Sharma" }
];

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("authUser");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  /* ================= LOGIN ================= */

  const login = (username, password) => {
    // 1️⃣ Hospital login
    const hospitalUser = HOSPITAL_USERS.find(
      u => u.username === username && u.password === password
    );

    if (hospitalUser) {
      setUser(hospitalUser);
      localStorage.setItem("authUser", JSON.stringify(hospitalUser));
      return { success: true, user: hospitalUser };
    }

    // 2️⃣ Normal user login
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const normalUser = users.find(
      u => u.email === username && u.password === password
    );

    if (normalUser) {
      const userObj = { ...normalUser, userType: "user" };
      setUser(userObj);
      localStorage.setItem("authUser", JSON.stringify(userObj));
      return { success: true, user: userObj };
    }

    return { success: false };
  };

  /* ================= USER REGISTER ================= */

  const registerUser = (data) => {
    const users = JSON.parse(localStorage.getItem("users")) || [];

    // ❗ prevent duplicate email
    const exists = users.find(u => u.email === data.email);
    if (exists) {
      return { success: false, message: "Account already exists" };
    }

    users.push(data);
    localStorage.setItem("users", JSON.stringify(users));

    return { success: true };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("authUser");
  };

  return (
    <AuthContext.Provider value={{ user, login, registerUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
