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
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const success = login(username.trim(), password.trim());

    if (!success) {
      setError('Invalid username or password');
      return;
    }

    navigate('/dashboard');
  };

  const handleQuickLogin = (role) => {
    const creds = {
      admin: { username: 'admin', password: '1234' },
      doctor: { username: 'drarun', password: '1234' },
      reception: { username: 'reception', password: '1234' }
    };

    const { username, password } = creds[role];
    const success = login(username, password);

    if (success) navigate('/dashboard');
    else setError('Login failed');
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <MedicalServicesIcon sx={{ fontSize: 60, color: 'primary.main' }} />
          <Typography variant="h4">Hospital Queue System</Typography>
          <Typography color="text.secondary">
            Sign in to access the dashboard
          </Typography>
        </Box>

        {error && <Alert severity="error">{error}</Alert>}

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Username"
            margin="normal"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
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
            sx={{ mt: 3 }}
          >
            SIGN IN
          </Button>
        </form>

        <Typography align="center" sx={{ my: 2 }}>
          Quick Login
        </Typography>

        <Grid container spacing={2}>
          <Grid item xs={4}>
            <Button fullWidth onClick={() => handleQuickLogin('admin')}>
              Admin
            </Button>
          </Grid>
          <Grid item xs={4}>
            <Button fullWidth onClick={() => handleQuickLogin('doctor')}>
              Doctor
            </Button>
          </Grid>
          <Grid item xs={4}>
            <Button fullWidth onClick={() => handleQuickLogin('reception')}>
              Reception
            </Button>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default Login;
