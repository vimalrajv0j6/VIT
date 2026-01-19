// src/pages/UserDashboard.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Grid
} from "@mui/material";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import DescriptionIcon from "@mui/icons-material/Description";

const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <Container maxWidth="md" sx={{ mt: 6 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        {/* HEADER */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" fontWeight="bold">
            👋 Welcome, {user?.name || "User"}
          </Typography>
          <Typography color="text.secondary">
            Manage your appointments and reports
          </Typography>
        </Box>

        {/* ACTIONS */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper
              elevation={2}
              sx={{
                p: 3,
                textAlign: "center",
                cursor: "pointer",
                "&:hover": { backgroundColor: "#f5f5f5" }
              }}
              onClick={() => navigate("/user/book-appointment")}
            >
              <EventAvailableIcon color="primary" sx={{ fontSize: 50 }} />
              <Typography variant="h6" mt={2}>
                Book Appointment
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Select doctor, date & time
              </Typography>
            </Paper>
          </Grid>

          <Grid item xs={12} md={6}>
            <Paper
              elevation={2}
              sx={{
                p: 3,
                textAlign: "center",
                cursor: "pointer",
                "&:hover": { backgroundColor: "#f5f5f5" }
              }}
              onClick={() => navigate("/user/reports")}
            >
              <DescriptionIcon color="success" sx={{ fontSize: 50 }} />
              <Typography variant="h6" mt={2}>
                Past Reports
              </Typography>
              <Typography variant="body2" color="text.secondary">
                View consultation history
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* LOGOUT */}
        <Box sx={{ textAlign: "right", mt: 4 }}>
          <Button color="error" onClick={() => { logout(); navigate("/login"); }}>
            Logout
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default UserDashboard;
