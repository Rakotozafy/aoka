import React, { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { inscription } from '../../Redux/Actions/authAction.js';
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
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PersonOutlineIcon from '@mui/icons-material/Person2';
import MailOutlineIcon from '@mui/icons-material/Mail';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';

import type { AppDispatch, RootState } from '../../Redux/store';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Inscription() {
    const [pseudo, setPseudo] = useState<string>('');
    const [email, setEmail] = useState<string>('');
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
            const trimmedEmail = email.trim();

            if (!trimmedPseudo) {
                setLocalError('Veuillez saisir un pseudo.');
                return;
            }
            if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
                setLocalError("Veuillez saisir une adresse e-mail valide.");
                return;
            }
            if (motDePasse.length < 8) {
                setLocalError('Le mot de passe doit contenir au moins 8 caractères.');
                return;
            }

            setLocalError('');
            try {
                const actionResult = await dispatch(
                    inscription(trimmedPseudo, motDePasse, trimmedEmail || undefined) as any
                );
                if (actionResult?.error) {
                    throw new Error(actionResult.payload || actionResult.error.message);
                }
                navigate('/accueil', { replace: true });
            } catch (err: any) {
                setLocalError(err?.message || "Échec de l'inscription.");
            }
        },
        [pseudo, email, motDePasse, dispatch, navigate]
    );

    const activeError = localError || error;

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'radial-gradient(circle at 80% 20%, #1e293b 0%, #0f172a 100%)',
                px: 2,
                py: 4,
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
                                    background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
                                    boxShadow: '0 10px 25px -5px rgba(236, 72, 153, 0.45)',
                                    mb: 2,
                                }}
                            >
                                <PersonAddIcon sx={{ fontSize: 34, color: '#fff' }} />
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
                                Inscription - Loto 90
                            </Typography>
                            <Typography variant="body2" sx={{ color: '#94a3b8', mt: 0.5 }}>
                                Créez votre compte pour tenter votre chance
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
                                fullWidth
                                label="Email (optionnel)"
                                type="email"
                                autoComplete="email"
                                disabled={loading}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <MailOutlineIcon sx={{ color: '#94a3b8' }} />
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
                                label="Mot de passe (min. 8 caractères)"
                                type={showPassword ? 'text' : 'password'}
                                autoComplete="new-password"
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
                                    background: 'linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)',
                                    boxShadow: '0 10px 20px -5px rgba(236, 72, 153, 0.4)',
                                    transition: 'all 0.2s ease-in-out',
                                    '&:hover': {
                                        background: 'linear-gradient(135deg, #db2777 0%, #7c3aed 100%)',
                                        transform: 'translateY(-1px)',
                                        boxShadow: '0 15px 25px -5px rgba(236, 72, 153, 0.55)',
                                    },
                                    '&:disabled': {
                                        background: 'rgba(236, 72, 153, 0.3)',
                                        color: 'rgba(255, 255, 255, 0.5)',
                                    },
                                }}
                            >
                                {loading ? (
                                    <CircularProgress size={24} sx={{ color: '#fff' }} />
                                ) : (
                                    "S'inscrire"
                                )}
                            </Button>

                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                                    Déjà un compte ?{' '}
                                    <Link
                                        component={RouterLink}
                                        to="/connexion"
                                        sx={{
                                            color: '#f472b6',
                                            fontWeight: 600,
                                            textDecoration: 'none',
                                            '&:hover': {
                                                color: '#f9a8d4',
                                                textDecoration: 'underline',
                                            },
                                        }}
                                    >
                                        Se connecter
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
            borderColor: 'rgba(244, 114, 182, 0.5)',
        },
        '&.Mui-focused fieldset': {
            borderColor: '#ec4899',
            borderWidth: '2px',
        },
    },
    '& .MuiInputLabel-root': {
        color: '#94a3b8',
        '&.Mui-focused': {
            color: '#f472b6',
        },
    },
};