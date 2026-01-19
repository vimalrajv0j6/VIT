// src/pages/UserRegister.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert
} from "@mui/material";

const UserRegister = () => {
  const { registerUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name || !form.email || !form.password) {
      setError("All fields are required");
      return;
    }

    // 🔒 Check existing users
    const existingUsers =
      JSON.parse(localStorage.getItem("users")) || [];

    const alreadyExists = existingUsers.find(
      (u) => u.email === form.email
    );

    if (alreadyExists) {
      setError("User already exists. Please login.");
      return;
    }

    // ✅ SAVE USER
    registerUser({
      name: form.name,
      email: form.email,
      password: form.password
    });

    setSuccess("Account created successfully!");
    setTimeout(() => navigate("/"), 1500);
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Typography variant="h4">Create User Account</Typography>
          <Typography color="text.secondary">
            Register to book appointments
          </Typography>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">{success}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Full Name"
            name="name"
            margin="normal"
            value={form.name}
            onChange={handleChange}
            required
          />

          <TextField
            fullWidth
            label="Email"
            name="email"
            type="email"
            margin="normal"
            value={form.email}
            onChange={handleChange}
            required
          />

          <TextField
            fullWidth
            label="Password"
            name="password"
            type="password"
            margin="normal"
            value={form.password}
            onChange={handleChange}
            required
          />

          <Button
            fullWidth
            type="submit"
            variant="contained"
            sx={{ mt: 3 }}
          >
            CREATE ACCOUNT
          </Button>
        </form>

        <Button
          fullWidth
          sx={{ mt: 2 }}
          onClick={() => navigate("/")}
        >
          Back to Login
        </Button>
      </Paper>
    </Container>
  );
};

export default UserRegister;
