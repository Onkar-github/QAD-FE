import React, { useState } from "react";
import {
  Container,
  Box,
  TextField,
  Button,
  Typography,
  Paper,
} from "@mui/material";
import { loginUser } from "../api/authService";
import { Navigate, useNavigate } from "react-router-dom";

import { Error } from "@mui/icons-material";
import Notification from "../components/Notification";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const navigate = useNavigate()
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    let res;
    try {
      res = await loginUser(email, password );
      console.log(res)
      localStorage.setItem("user", JSON.stringify(res.user));
      navigate("/alerts");
    } catch (err) {
      console.log(err.response?.data);
      setError(err.response?.data.error || "Login failed. Please try again.");
      setShowModal(true)
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setShowModal(false);
  }

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ p: 4, mt: 10, borderRadius: 3 }}>
        <Typography variant="h5" align="center" gutterBottom>
          Login
        </Typography>
        <Box component="form" onSubmit={handleLogin}>
          <TextField
            label="User ID"

            fullWidth
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <TextField
            label="Password"
            type="password"
            fullWidth
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <Typography color="error" variant="body2" sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{ mt: 3 }}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </Box>
      </Paper>
      {error && <Notification message={error} title={"Error"} severity="error"  show={true} onClose={handleClose} icon={<Error/>}/>}
    </Container>
  );
}
