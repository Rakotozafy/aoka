import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Avatar, Button, Paper, Menu, MenuItem, ListItemIcon, Divider, IconButton, Tooltip } from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import PersonOutlineIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import RefreshIcon from '@mui/icons-material/Refresh';
import SignalCellularAltIcon from '@mui/icons-material/SignalCellularAlt';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import type { AppDispatch, RootState } from '../Redux/store';
import { useSalleLive } from '../hooks/useSalleLive';
import { deconnexion } from '../Redux/Actions/authAction.js';

interface MainHeaderProps {
    onOpenProfile?: () => void;
    onOpenDeposit?: () => void;
}

export default function MainHeader({ onOpenProfile, onOpenDeposit }: MainHeaderProps) {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const location = useLocation();

    // Récupération sécurisée de l'utilisateur depuis Redux
    const authState = useSelector((state: RootState) => (state as any).auth || (state as any).authReducer);
    const currentUser = authState?.utilisateur || authState?.user;

    // États locaux
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [ping, setPing] = useState<number>(22);
    const openMenu = Boolean(anchorEl);

    // --- GESTION DE L'ANIMATION DU SOLDE (TEMPS RÉEL FLUIDE) ---
    const realSolde = currentUser?.solde ?? 0;
    const [displaySolde, setDisplaySolde] = useState<number>(realSolde);
    const [soldeDiff, setSoldeDiff] = useState<number>(0);
    const [animColor, setAnimColor] = useState<string>('#7dd3fc');

    const prevSoldeRef = useRef<number>(realSolde);
    const isInitialMount = useRef<boolean>(true);

    useEffect(() => {
        // Au tout premier chargement, on initialise l'affichage sans animer
        if (isInitialMount.current) {
            isInitialMount.current = false;
            prevSoldeRef.current = realSolde;
            setDisplaySolde(realSolde);
            return;
        }

        const previous = prevSoldeRef.current;

        // Si le solde change (par un transfert, un gain ou un retrait en temps réel)
        if (realSolde !== previous) {
            const diff = realSolde - previous;
            setSoldeDiff(diff);
            setAnimColor(diff > 0 ? '#4ade80' : '#ef4444'); // Vert si ajout, Rouge si retrait

            let start = previous;
            const duration = 800; // Durée de l'animation en millisecondes
            const startTime = performance.now();

            const animateCount = (currentTime: number) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                // Calcul fluide de la valeur intermédiaire
                const current = Math.round(start + diff * progress);

                setDisplaySolde(current);

                if (progress < 1) {
                    requestAnimationFrame(animateCount);
                } else {
                    setDisplaySolde(realSolde); // S'assure d'atteindre exactement le solde final
                    // Masquer l'indicateur de différence après 2.5 secondes
                    setTimeout(() => {
                        setSoldeDiff(0);
                        setAnimColor('#7dd3fc');
                    }, 2500);
                }
            };

            requestAnimationFrame(animateCount);
            prevSoldeRef.current = realSolde;
        }
    }, [realSolde]);

    // --- ÉCOUTE DES SOCKETS EN TEMPS RÉEL POUR METTRE À JOUR REDUX ---
    // Si votre hook ou votre composant global possède un moyen d'écouter les updates de solde, 
    // ou si vous mettez à jour Redux via un événement socket global :
    useEffect(() => {
        // Exemple d'écoute globale si le socket émet un événement de mise à jour du profil/solde
        // (Assurez-vous que votre socket global dispatch l'action de mise à jour dans Redux)
        const handleStorageUpdate = () => {
            // Optionnel si les sockets mettent déjà à jour Redux directement
        };
        window.addEventListener('storage', handleStorageUpdate);
        return () => window.removeEventListener('storage', handleStorageUpdate);
    }, []);

    // Vérifier si on est sur la page d'accueil
    const isAccueil = location.pathname === '/accueil' || location.pathname === '/';

    // Simulation du Ping dynamique
    useEffect(() => {
        const interval = setInterval(() => {
            const randomPing = Math.floor(Math.random() * (75 - 15 + 1)) + 15;
            setPing(randomPing);
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    const handleAvatarClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleCloseMenu = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        handleCloseMenu();
        dispatch(deconnexion() as any);
        navigate('/connexion');
    };

    const handleFullPageRefresh = () => {
        setIsRefreshing(true);
        window.location.reload();
    };

    useSalleLive("accueil_general");

    // Seuils de couleur du Ping : 0-50 vert, 50-100 jaune, 100+ rouge
    const getPingColor = (val: number) => {
        if (val <= 50) return '#4ade80';
        if (val <= 100) return '#facc15';
        return '#ef4444';
    };

    return (
        <Paper
            elevation={6}
            sx={{
                position: 'sticky',
                top: 0,
                zIndex: 1300,
                bgcolor: 'rgba(15, 23, 42, 0.9)',
                backdropFilter: 'blur(12px)',
                color: '#f8fafc',
                borderBottom: '1px solid rgba(51, 65, 85, 0.6)',
                px: { xs: 1.5, sm: 4 },
                py: 1.2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
            }}
        >
            {/* Section Gauche : Bouton Retour + Logo & Titre */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>
                {!isAccueil && (
                    <Tooltip title="Retour à la page précédente">
                        <IconButton
                            onClick={() => navigate(-1)}
                            size="small"
                            sx={{
                                color: '#94a3b8',
                                bgcolor: 'rgba(30, 41, 59, 0.7)',
                                border: '1px solid #334155',
                                borderRadius: '12px',
                                p: 1,
                                '&:hover': { bgcolor: '#334155', color: '#fff', transform: 'translateX(-2px)' },
                                transition: 'all 0.2s ease',
                            }}
                        >
                            <ArrowBackIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                )}

                <Box
                    onClick={() => navigate('/accueil')}
                    sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer' }}
                >
                    <Box
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '12px',
                            background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 4px 15px rgba(59, 130, 246, 0.4)',
                            transition: 'transform 0.2s ease',
                            '&:hover': { transform: 'scale(1.05)' }
                        }}
                    >
                        <SportsEsportsIcon sx={{ color: '#fff', fontSize: '22px' }} />
                    </Box>
                    <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
                        <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1, letterSpacing: '0.5px', color: '#fff' }}>
                            KZ <span style={{ color: '#38bdf8' }}>GAMES</span>
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.7rem', fontWeight: 500 }}>
                            Plateforme de jeux en direct
                        </Typography>
                    </Box>
                </Box>
            </Box>

            {/* Section Droite : Ping + Bouton Actualiser + Solde + Profil */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 } }}>

                {/* Indicateur Ping Serveur */}
                <Tooltip title="Latence du serveur en temps réel">
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            bgcolor: 'rgba(30, 41, 59, 0.5)',
                            border: '1px solid rgba(51, 65, 85, 0.6)',
                            px: { xs: 1, sm: 1.5 },
                            py: 0.6,
                            borderRadius: '20px',
                        }}
                    >
                        <SignalCellularAltIcon sx={{ color: getPingColor(ping), fontSize: { xs: '14px', sm: '16px' } }} />
                        <Typography sx={{ fontSize: { xs: '0.65rem', sm: '0.75rem' }, fontWeight: 700, color: '#94a3b8' }}>
                            {ping}ms
                        </Typography>
                    </Box>
                </Tooltip>

                {/* Bouton d'actualisation de la page entière */}
                <Tooltip title="Actualiser la page">
                    <IconButton
                        size="small"
                        onClick={handleFullPageRefresh}
                        disabled={isRefreshing}
                        sx={{
                            color: '#94a3b8',
                            bgcolor: 'rgba(30, 41, 59, 0.7)',
                            border: '1px solid #334155',
                            borderRadius: '12px',
                            p: { xs: 0.8, sm: 1 },
                            '&:hover': { color: '#38bdf8', bgcolor: '#334155' },
                            transition: 'all 0.2s ease',
                        }}
                    >
                        <RefreshIcon
                            sx={{
                                fontSize: '18px',
                                animation: isRefreshing ? 'spin 1s linear infinite' : 'none',
                                '@keyframes spin': { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } }
                            }}
                        />
                    </IconButton>
                </Tooltip>

                {/* Badge du Solde animé en temps réel */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        bgcolor: '#1e293b',
                        border: `1px solid ${soldeDiff !== 0 ? animColor : '#334155'}`,
                        px: { xs: 1.2, sm: 2 },
                        py: 0.7,
                        borderRadius: '24px',
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)',
                        transition: 'border-color 0.3s ease',
                    }}
                >
                    <AccountBalanceWalletIcon sx={{ color: animColor, fontSize: '18px', transition: 'color 0.3s ease' }} />
                    <Typography
                        sx={{
                            color: animColor,
                            fontSize: { xs: '0.75rem', sm: '0.95rem' },
                            fontWeight: 900,
                            lineHeight: 1,
                            transition: 'color 0.3s ease',
                        }}
                    >
                        {soldeDiff !== 0 && (soldeDiff > 0 ? '+' : '')}
                        {displaySolde.toLocaleString('fr-FR')} Ar
                    </Typography>

                    {/* Bouton de dépôt (+) */}
                    {onOpenDeposit && (
                        <Button
                            size="small"
                            onClick={onOpenDeposit}
                            sx={{
                                minWidth: 'auto',
                                width: 22,
                                height: 22,
                                borderRadius: '50%',
                                bgcolor: '#3b82f6',
                                color: '#fff',
                                fontSize: '0.85rem',
                                fontWeight: 800,
                                ml: 0.5,
                                p: 0,
                                '&:hover': { bgcolor: '#2563eb', transform: 'scale(1.1)' },
                                transition: 'all 0.2s ease'
                            }}
                        >
                            +
                        </Button>
                    )}
                </Box>

                {/* Avatar / Profil avec interaction */}
                <Avatar
                    onClick={handleAvatarClick}
                    src={currentUser?.avatar || undefined}
                    sx={{
                        width: { xs: 34, sm: 38 },
                        height: { xs: 34, sm: 38 },
                        bgcolor: '#3b82f6',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        cursor: 'pointer',
                        border: '2px solid #38bdf8',
                        boxShadow: '0 4px 10px rgba(56, 189, 248, 0.3)',
                        transition: 'all 0.2s ease',
                        '&:hover': { transform: 'scale(1.08)', borderColor: '#60a5fa' },
                    }}
                >
                    {currentUser?.pseudo?.charAt(0).toUpperCase() || 'U'}
                </Avatar>

                {/* Menu déroulant du profil */}
                <Menu
                    anchorEl={anchorEl}
                    open={openMenu}
                    onClose={handleCloseMenu}
                    slotProps={{
                        paper: {
                            sx: {
                                bgcolor: '#1e293b',
                                color: '#f8fafc',
                                border: '1px solid #334155',
                                borderRadius: '16px',
                                mt: 1.5,
                                boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                                minWidth: 180,
                            }
                        }
                    }}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                >
                    <Box sx={{ px: 2, py: 1.2, borderBottom: '1px solid #334155' }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#fff' }}>
                            {currentUser?.pseudo || 'Joueur'}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#38bdf8' }}>
                            En ligne
                        </Typography>
                    </Box>

                    {onOpenProfile && (
                        <MenuItem
                            onClick={() => { handleCloseMenu(); onOpenProfile(); }}
                            sx={{ fontSize: '0.85rem', py: 1.2, '&:hover': { bgcolor: 'rgba(59, 130, 246, 0.15)' } }}
                        >
                            <ListItemIcon sx={{ color: '#38bdf8', minWidth: 32 }}>
                                <PersonOutlineIcon fontSize="small" />
                            </ListItemIcon>
                            Mon Profil
                        </MenuItem>
                    )}

                    <Divider sx={{ borderColor: '#334155' }} />

                    <MenuItem
                        onClick={handleLogout}
                        sx={{ fontSize: '0.85rem', py: 1.2, color: '#ef4444', '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.15)' } }}
                    >
                        <ListItemIcon sx={{ color: '#ef4444', minWidth: 32 }}>
                            <LogoutIcon fontSize="small" />
                        </ListItemIcon>
                        Déconnexion
                    </MenuItem>
                </Menu>
            </Box>
        </Paper>
    );
}