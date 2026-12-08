import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import Connexion from './pages/Login/Connexion';
import Inscription from './pages/Login/Inscription';
import Accueil from './pages/Home/Accueil';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';
import { chargerProfil } from './Redux/Actions/authAction.js';
import type { AppDispatch } from './Redux/store';
import Salles from './pages/Salle/Salles.js';
import SalleDetail from './components/salles/SalleDetail.js';
import TestResultat from './pages/Salle/testlive.js';
import AppLayout from './layout/AppLayout';
import LotoAmbientLayout from './layout/LotoAmbientLayout.js';
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#1976d2' },
    secondary: { main: '#9c27b0' },
  },
});

export default function App() {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    const token = localStorage.getItem("loto90_token");
    if (token) {
      dispatch(chargerProfil() as any).catch(() => {
        // Token invalide ou expiré géré par l'action
      });
    }
  }, [dispatch]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          {/* Routes publiques (sans le Header) */}
          <Route
            path="/connexion"
            element={
              <PublicRoute>
                <Connexion />
              </PublicRoute>
            }
          />
          <Route
            path="/inscription"
            element={
              <PublicRoute>
                <Inscription />
              </PublicRoute>
            }
          />

          {/* Routes protégées avec le MainHeader persistant via AppLayout */}
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/accueil" element={<Accueil />} />

            <Route path="/salles" element={<Salles />} />
            <Route path="/salle/:id" element={<SalleDetail />} />
            <Route path="/test" element={<TestResultat />} />
          </Route>

          {/* Redirection par défaut */}
          <Route path="*" element={<Navigate to="/connexion" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}