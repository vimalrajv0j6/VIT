// src/pages/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  Grid
} from '@mui/material';
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // SIMPLE AUTH - For demo only
    // In real app, this would be API call
    if (username && password) {
      // Mock user data
      const userData = {
        id: 1,
        name: 'Admin User',
        role: 'admin',
        email: username
      };
      
      // Mock token
      const token = 'mock-jwt-token-' + Date.now();
      
      login(userData, token);
      navigate('/dashboard');
    } else {
      setError('Please enter username and password');
    }
  };

  const handleQuickLogin = (role) => {
    const users = {
      admin: { username: 'admin@hospital.com', password: 'admin123' },
      doctor: { username: 'doctor@hospital.com', password: 'doctor123' },
      reception: { username: 'reception@hospital.com', password: 'recep123' }
    };

    setUsername(users[role].username);
    setPassword(users[role].password);
    
    // Auto login after 500ms
    setTimeout(() => {
      const userData = {
        id: role === 'admin' ? 1 : role === 'doctor' ? 2 : 3,
        name: role.charAt(0).toUpperCase() + role.slice(1) + ' User',
        role: role,
        email: users[role].username
      };
      
      const token = 'mock-jwt-token-' + role + '-' + Date.now();
      login(userData, token);
      navigate('/dashboard');
    }, 500);
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <MedicalServicesIcon sx={{ fontSize: 60, color: 'primary.main' }} />
          <Typography variant="h4" component="h1" gutterBottom>
            Hospital Queue System
          </Typography>
          <Typography variant="body1" color="textSecondary">
            Sign in to access the dashboard
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Email / Username"
            variant="outlined"
            margin="normal"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            variant="outlined"
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button
            fullWidth
            type="submit"
            variant="contained"
            size="large"
            sx={{ mt: 3, mb: 2 }}
          >
            Sign In
          </Button>
        </form>

        <Typography variant="body2" color="textSecondary" align="center" sx={{ mt: 3, mb: 2 }}>
          OR QUICK LOGIN (for demo)
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={4}>
            <Button
              fullWidth
              variant="outlined"
              color="primary"
              onClick={() => handleQuickLogin('admin')}
            >
              Admin
            </Button>
          </Grid>
          <Grid item xs={4}>
            <Button
              fullWidth
              variant="outlined"
              color="secondary"
              onClick={() => handleQuickLogin('doctor')}
            >
              Doctor
            </Button>
          </Grid>
          <Grid item xs={4}>
            <Button
              fullWidth
              variant="outlined"
              color="success"
              onClick={() => handleQuickLogin('reception')}
            >
              Reception
            </Button>
          </Grid>
        </Grid>

        <Typography variant="caption" color="textSecondary" sx={{ mt: 3, display: 'block' }}>
          Demo credentials will be auto-filled and logged in
        </Typography>
      </Paper>
    </Container>
  );
};

export default Login;