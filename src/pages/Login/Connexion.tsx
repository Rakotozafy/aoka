import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { connexion } from '../../Redux/Actions/authAction.js';
import { Container, Box, TextField, Button, Typography, Alert, Paper } from '@mui/material';
import CasinoIcon from '@mui/icons-material/Casino';

// Utilise "import type" avec le bon chemin relatif (../../Redux/store)
import type { AppDispatch, RootState } from '../../Redux/store';

export default function Connexion() {
    const [pseudo, setPseudo] = useState<string>('');
    const [motDePasse, setMotDePasse] = useState<string>('');
    const [localError, setLocalError] = useState<string>('');

    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const authState = useSelector((state: RootState) => (state as any).auth || (state as any).authReducer);
    const loading = authState?.loading || false;
    const error = authState?.error || null;

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLocalError('');
        try {
            await dispatch(connexion({ pseudo, motDePasse }) as any);
            navigate('/accueil');
        } catch (err: any) {
            setLocalError(err.message || "Échec de la connexion");
        }
    };

    return (
        <Container maxWidth="xs">
            <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Paper elevation={3} sx={{ p: 4, width: '100%', borderRadius: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <CasinoIcon color="primary" sx={{ fontSize: 50, mb: 1 }} />
                    <Typography component="h1" variant="h5" sx={{ mb: 3, fontWeight: 'bold' }}>
                        Connexion - Loto 90
                    </Typography>

                    {(localError || error) && (
                        <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
                            {localError || error}
                        </Alert>
                    )}

                    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            label="Pseudo"
                            autoComplete="username"
                            autoFocus
                            value={pseudo}
                            onChange={(e) => setPseudo(e.target.value)}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            label="Mot de passe"
                            type="password"
                            autoComplete="current-password"
                            value={motDePasse}
                            onChange={(e) => setMotDePasse(e.target.value)}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            disabled={loading}
                            sx={{ mt: 3, mb: 2, py: 1.5, fontWeight: 'bold' }}
                        >
                            {loading ? "Connexion en cours..." : "Se connecter"}
                        </Button>
                        <Box sx={{ textAlign: 'center' }}>
                            <Link to="/inscription" style={{ textDecoration: 'none', color: '#1976d2' }}>
                                Pas encore de compte ? S'inscrire
                            </Link>
                        </Box>
                    </Box>
                </Paper>
            </Box>
        </Container>
    );
}