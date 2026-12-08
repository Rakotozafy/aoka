import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { inscription } from '../../Redux/Actions/authAction.js';
import { Container, Box, TextField, Button, Typography, Alert, Paper } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import type { AppDispatch, RootState } from '../../Redux/store';

export default function Inscription() {
    const [pseudo, setPseudo] = useState<string>('');
    const [email, setEmail] = useState<string>('');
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
            await dispatch(inscription(pseudo, motDePasse, email) as any);
            navigate('/accueil');
        } catch (err: any) {
            setLocalError(err.message || "Échec de l'inscription");
        }
    };

    return (
        <Container maxWidth="xs">
            <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Paper elevation={3} sx={{ p: 4, width: '100%', borderRadius: 3, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <PersonAddIcon color="secondary" sx={{ fontSize: 50, mb: 1 }} />
                    <Typography component="h1" variant="h5" sx={{ mb: 3, fontWeight: 'bold' }}>
                        Inscription - Loto 90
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
                            value={pseudo}
                            onChange={(e) => setPseudo(e.target.value)}
                        />
                        <TextField
                            margin="normal"
                            fullWidth
                            label="Email (optionnel)"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            label="Mot de passe (min. 8 caractères)"
                            type="password"
                            value={motDePasse}
                            onChange={(e) => setMotDePasse(e.target.value)}
                        />
                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            color="secondary"
                            disabled={loading}
                            sx={{ mt: 3, mb: 2, py: 1.5, fontWeight: 'bold' }}
                        >
                            {loading ? "Inscription..." : "S'inscrire"}
                        </Button>
                        <Box sx={{ textAlign: 'center' }}>
                            <Link to="/connexion" style={{ textDecoration: 'none', color: '#9c27b0' }}>
                                Déjà un compte ? Se connecter
                            </Link>
                        </Box>
                    </Box>
                </Paper>
            </Box>
        </Container>
    );
}