import React, { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { connexion } from '../../Redux/Actions/authAction.js';
import {
    Container,
    Box,
    TextField,
    Button,
    Typography,
    Alert,
    Paper,
    InputAdornment,
    IconButton,
    CircularProgress,
    Link,
    Fade
} from '@mui/material';
import CasinoIcon from '@mui/icons-material/Casino';
import PersonOutlineIcon from '@mui/icons-material/Person2';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

import type { AppDispatch, RootState } from '../../Redux/store';

export default function Connexion() {
    const [pseudo, setPseudo] = useState<string>('');
    const [motDePasse, setMotDePasse] = useState<string>('');
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [localError, setLocalError] = useState<string>('');

    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    // Sélection optimisée du state Redux
    const { loading, error } = useSelector((state: RootState) => {
        const auth = (state as any).auth || (state as any).authReducer;
        return {
            loading: Boolean(auth?.loading),
            error: auth?.error || null,
        };
    });

    const handleTogglePassword = useCallback(() => {
        setShowPassword((prev) => !prev);
    }, []);

    const handleSubmit = useCallback(
        async (e: React.FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            const trimmedPseudo = pseudo.trim();

            if (!trimmedPseudo || !motDePasse) {
                setLocalError('Veuillez remplir tous les champs.');
                return;
            }

            setLocalError('');
            try {
                const actionResult = await dispatch(
                    connexion({ pseudo: trimmedPseudo, motDePasse }) as any
                );
                // Compatible Redux Toolkit (unwrap) et Redux Thunk classique
                if (actionResult?.error) {
                    throw new Error(actionResult.payload || actionResult.error.message);
                }
                navigate('/accueil', { replace: true });
            } catch (err: any) {
                setLocalError(err?.message || 'Identifiants incorrects ou erreur serveur.');
            }
        },
        [pseudo, motDePasse, dispatch, navigate]
    );

    const activeError = localError || error;

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'radial-gradient(circle at 20% 20%, #1e293b 0%, #0f172a 100%)',
                px: 2,
            }}
        >
            <Container maxWidth="xs" disableGutters>
                <Fade in timeout={600}>
                    <Paper
                        elevation={0}
                        sx={{
                            p: { xs: 3, sm: 4.5 },
                            borderRadius: 4,
                            background: 'rgba(30, 41, 59, 0.7)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
                            color: '#f8fafc',
                        }}
                    >
                        {/* En-tête & Logo */}
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
                            <Box
                                sx={{
                                    width: 64,
                                    height: 64,
                                    borderRadius: '18px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                                    boxShadow: '0 10px 25px -5px rgba(99, 102, 241, 0.5)',
                                    mb: 2,
                                }}
                            >
                                <CasinoIcon sx={{ fontSize: 36, color: '#fff' }} />
                            </Box>
                            <Typography
                                component="h1"
                                variant="h5"
                                sx={{
                                    fontWeight: 800,
                                    letterSpacing: '-0.5px',
                                    background: 'linear-gradient(to right, #ffffff, #cbd5e1)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                }}
                            >
                                Loto 90
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#94a3b8', mt: 0.5 }}>
                                Connectez-vous pour rejoindre la partie
                            </Typography>
                        </Box>

                        {/* Alerte d'erreur */}
                        {activeError && (
                            <Alert
                                severity="error"
                                variant="filled"
                                sx={{
                                    mb: 2.5,
                                    borderRadius: 2,
                                    backgroundColor: 'rgba(239, 68, 68, 0.9)',
                                }}
                            >
                                {activeError}
                            </Alert>
                        )}

                        {/* Formulaire */}
                        <Box component="form" onSubmit={handleSubmit} noValidate>
                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                label="Pseudo"
                                autoComplete="username"
                                autoFocus
                                disabled={loading}
                                value={pseudo}
                                onChange={(e) => setPseudo(e.target.value)}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <PersonOutlineIcon sx={{ color: '#94a3b8' }} />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                                sx={inputStyles}
                            />

                            <TextField
                                margin="normal"
                                required
                                fullWidth
                                label="Mot de passe"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="current-password"
                                disabled={loading}
                                value={motDePasse}
                                onChange={(e) => setMotDePasse(e.target.value)}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <LockOutlinedIcon sx={{ color: '#94a3b8' }} />
                                            </InputAdornment>
                                        ),
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    aria-label="Afficher ou masquer le mot de passe"
                                                    onClick={handleTogglePassword}
                                                    edge="end"
                                                    sx={{ color: '#94a3b8' }}
                                                >
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                                sx={inputStyles}
                            />

                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                disabled={loading}
                                sx={{
                                    mt: 3.5,
                                    mb: 2.5,
                                    py: 1.5,
                                    borderRadius: 2.5,
                                    fontWeight: 700,
                                    fontSize: '0.95rem',
                                    textTransform: 'none',
                                    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                                    boxShadow: '0 10px 20px -5px rgba(99, 102, 241, 0.4)',
                                    transition: 'all 0.2s ease-in-out',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                                        transform: 'translateY(-1px)',
                                        boxShadow: '0 15px 25px -5px rgba(99, 102, 241, 0.55)',
                                    },
                                    '&:disabled': {
                                        background: 'rgba(99, 102, 241, 0.3)',
                                        color: 'rgba(255, 255, 255, 0.5)',
                                    },
                                }}
                            >
                                {loading ? (
                                    <CircularProgress size={24} sx={{ color: '#fff' }} />
                                ) : (
                                    'Se connecter'
                                )}
                            </Button>

                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                                    Pas encore de compte ?{' '}
                                    <Link
                                        component={RouterLink}
                                        to="/inscription"
                                        sx={{
                                            color: '#818cf8',
                                            fontWeight: 600,
                                            textDecoration: 'none',
                                            '&:hover': {
                                                color: '#a5b4fc',
                                                textDecoration: 'underline',
                                            },
                                        }}
                                    >
                                        S'inscrire
                                    </Link>
                                </Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Fade>
            </Container>
        </Box>
    );
}

// Styles externalisés pour éviter la recréation d'objets à chaque rendu
const inputStyles = {
    '& .MuiOutlinedInput-root': {
        color: '#f8fafc',
        borderRadius: 2.5,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        transition: 'all 0.2s',
        '& fieldset': {
            borderColor: 'rgba(255, 255, 255, 0.12)',
        },
        '&:hover fieldset': {
            borderColor: 'rgba(129, 140, 248, 0.5)',
        },
        '&.Mui-focused fieldset': {
            borderColor: '#6366f1',
            borderWidth: '2px',
        },
    },
    '& .MuiInputLabel-root': {
        color: '#94a3b8',
        '&.Mui-focused': {
            color: '#818cf8',
        },
    },
};