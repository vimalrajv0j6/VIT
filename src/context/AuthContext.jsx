import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

/* ================= HOSPITAL USERS (FIXED) ================= */

const HOSPITAL_USERS = [
  // ADMIN
  {
    username: "admin",
    password: "1234",
    role: "admin",
    userType: "hospital",
    name: "Admin"
  },

  // RECEPTION
  {
    username: "reception",
    password: "1234",
    role: "reception",
    userType: "hospital",
    name: "Reception"
  },

  // DOCTORS (11)
  {
    username: "drarun",
    password: "1234",
    role: "doctor",
    userType: "hospital",
    name: "Dr. Arun Kumar",
    doctorName: "Dr. Arun Kumar"
  },
  {
    username: "drpriya",
    password: "1234",
    role: "doctor",
    userType: "hospital",
    name: "Dr. Priya Sharma",
    doctorName: "Dr. Priya Sharma"
  },
  {
    username: "drramesh",
    password: "1234",
    role: "doctor",
    userType: "hospital",
    name: "Dr. Ramesh Iyer",
    doctorName: "Dr. Ramesh Iyer"
  },
  {
    username: "drsneha",
    password: "1234",
    role: "doctor",
    userType: "hospital",
    name: "Dr. Sneha Reddy",
    doctorName: "Dr. Sneha Reddy"
  },
  {
    username: "drvikram",
    password: "1234",
    role: "doctor",
    userType: "hospital",
    name: "Dr. Vikram Singh",
    doctorName: "Dr. Vikram Singh"
  },
  {
    username: "dranjali",
    password: "1234",
    role: "doctor",
    userType: "hospital",
    name: "Dr. Anjali Mehta",
    doctorName: "Dr. Anjali Mehta"
  },
  {
    username: "drkarthik",
    password: "1234",
    role: "doctor",
    userType: "hospital",
    name: "Dr. Karthik Raj",
    doctorName: "Dr. Karthik Raj"
  },
  {
    username: "drneha",
    password: "1234",
    role: "doctor",
    userType: "hospital",
    name: "Dr. Neha Patel",
    doctorName: "Dr. Neha Patel"
  },
  {
    username: "drsuresh",
    password: "1234",
    role: "doctor",
    userType: "hospital",
    name: "Dr. Suresh Rao",
    doctorName: "Dr. Suresh Rao"
  },
  {
    username: "drdivya",
    password: "1234",
    role: "doctor",
    userType: "hospital",
    name: "Dr. Divya Nair",
    doctorName: "Dr. Divya Nair"
  },
  {
    username: "drsharma",
    password: "1234",
    role: "doctor",
    userType: "hospital",
    name: "Dr. Sharma",
    doctorName: "Dr. Sharma"
  }
];

/* ================= PROVIDER ================= */

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem("hospitalUser");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  /* ================= LOGIN ================= */
  const login = (username, password) => {
    const foundUser = HOSPITAL_USERS.find(
      u => u.username === username && u.password === password
    );

    if (!foundUser) {
      return { success: false, message: "Invalid username or password" };
    }

    setUser(foundUser);
    localStorage.setItem("hospitalUser", JSON.stringify(foundUser));

    return { success: true, user: foundUser };
  };

  /* ================= LOGOUT ================= */
  const logout = () => {
    setUser(null);
    localStorage.removeItem("hospitalUser");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
