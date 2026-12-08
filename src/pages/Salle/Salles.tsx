import React, { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Box,
    Typography,
    Button,
    Paper,
    Card,
    CardContent,
    CardActions,
    Chip,
    Skeleton,
    Grid,
    Stack,
} from '@mui/material';
import MeetingRoomRoundedIcon from '@mui/icons-material/MeetingRoomRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import DiamondRoundedIcon from '@mui/icons-material/DiamondRounded';
import AutoAwesomeRoundedIcon from '@mui/icons-material/AutoAwesomeRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import VerifiedUserRoundedIcon from '@mui/icons-material/VerifiedUserRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import MonochromePhotosRoundedIcon from '@mui/icons-material/MonochromePhotosRounded';

import { chargerSalles } from '../../Redux/Actions/salleAction';
import type { AppDispatch, RootState } from '../../Redux/store';

// --- TYPES ---
interface Salle {
    _id?: string;
    id?: string;
    nom?: string;
    description?: string;
    sousTitre?: string;
    type?: string;
    statut?: 'WAITING' | 'PLAYING' | string;
    prixCarton?: number;
    nombreJoueurs?: number;
    joueurs?: unknown[];
}

interface SalleState {
    loading: boolean;
    items: Salle[];
    error: string | null;
}

interface ThemeSalle {
    label: string;
    defaultTitle: string;
    defaultSubtitle: string;
    accent: string;
    accentSoft: string;
    border: string;
    borderHover: string;
    cardBg: string;
    glowSpot: string;
    hoverShadow: string;
    ctaBg: string;
    ctaHover: string;
    ctaShadow: string;
    Icon: React.ElementType;
    variant: 'debutant' | 'classique' | 'premium' | 'custom';
}

// --- THEMES PAR TYPE DE SALLE ---
const THEMES_SALLE: Record<'DEBUTANT' | 'CLASSIQUE' | 'PREMIUM', ThemeSalle> = {
    DEBUTANT: {
        label: 'Débutant',
        defaultTitle: 'Salle Débutant',
        defaultSubtitle: 'Idéale pour bien commencer',
        accent: '#4ade80',
        accentSoft: 'rgba(34, 197, 94, 0.16)',
        border: 'rgba(74, 222, 128, 0.45)',
        borderHover: 'rgba(74, 222, 128, 0.9)',
        cardBg: 'linear-gradient(155deg, rgba(16, 48, 42, 0.92) 0%, rgba(11, 24, 46, 0.95) 55%, rgba(9, 14, 34, 0.98) 100%)',
        glowSpot: 'radial-gradient(circle at 82% 58%, rgba(56, 189, 248, 0.28), transparent 55%)',
        hoverShadow: '0 22px 48px -12px rgba(34, 197, 94, 0.35)',
        ctaBg: 'linear-gradient(90deg, #16a34a 0%, #22c55e 55%, #4ade80 100%)',
        ctaHover: 'linear-gradient(90deg, #22c55e 0%, #4ade80 60%, #86efac 100%)',
        ctaShadow: '0 8px 24px rgba(34, 197, 94, 0.42)',
        Icon: BarChartRoundedIcon,
        variant: 'debutant',
    },
    CLASSIQUE: {
        label: 'Classique',
        defaultTitle: 'Salle Classique',
        defaultSubtitle: 'Le jeu équilibré pour tous',
        accent: '#facc15',
        accentSoft: 'rgba(250, 204, 21, 0.16)',
        border: 'rgba(250, 204, 21, 0.42)',
        borderHover: 'rgba(250, 204, 21, 0.88)',
        cardBg: 'linear-gradient(155deg, rgba(22, 34, 62, 0.94) 0%, rgba(28, 25, 42, 0.95) 55%, rgba(12, 15, 32, 0.98) 100%)',
        glowSpot: 'radial-gradient(circle at 82% 62%, rgba(245, 158, 11, 0.28), transparent 56%)',
        hoverShadow: '0 22px 48px -12px rgba(245, 158, 11, 0.35)',
        ctaBg: 'linear-gradient(90deg, #0284c7 0%, #0ea5e9 55%, #38bdf8 100%)',
        ctaHover: 'linear-gradient(90deg, #0ea5e9 0%, #38bdf8 60%, #7dd3fc 100%)',
        ctaShadow: '0 8px 24px rgba(14, 165, 233, 0.42)',
        Icon: StarRoundedIcon,
        variant: 'classique',
    },
    PREMIUM: {
        label: 'Premium',
        defaultTitle: 'Salle Premium',
        defaultSubtitle: 'Pour les grands joueurs',
        accent: '#60a5fa',
        accentSoft: 'rgba(96, 165, 250, 0.18)',
        border: 'rgba(168, 85, 247, 0.52)',
        borderHover: 'rgba(192, 132, 252, 0.95)',
        cardBg: 'linear-gradient(155deg, rgba(35, 21, 66, 0.94) 0%, rgba(23, 18, 52, 0.96) 55%, rgba(10, 12, 30, 0.98) 100%)',
        glowSpot: 'radial-gradient(circle at 82% 62%, rgba(168, 85, 247, 0.32), transparent 58%)',
        hoverShadow: '0 22px 48px -12px rgba(168, 85, 247, 0.4)',
        ctaBg: 'linear-gradient(90deg, #7e22ce 0%, #a855f7 55%, #c084fc 100%)',
        ctaHover: 'linear-gradient(90deg, #9333ea 0%, #c084fc 60%, #d8b4fe 100%)',
        ctaShadow: '0 8px 24px rgba(168, 85, 247, 0.42)',
        Icon: DiamondRoundedIcon,
        variant: 'premium',
    },
};

const getThemeSalle = (type?: string): ThemeSalle => {
    const raw = (type || '').trim();
    const upper = raw.toUpperCase();

    if (['DEBUTANT', 'DÉBUTANT', 'BEGINNER', 'STARTER', 'NOVICE'].includes(upper)) {
        return { ...THEMES_SALLE.DEBUTANT, label: raw || 'Débutant' };
    }
    if (['PREMIUM', 'VIP', 'DIAMOND', 'GOLD'].includes(upper)) {
        return { ...THEMES_SALLE.PREMIUM, label: raw || 'Premium' };
    }
    if (!raw || ['CLASSIQUE', 'CLASSIC', 'STANDARD', 'NORMAL'].includes(upper)) {
        return { ...THEMES_SALLE.CLASSIQUE, label: 'Classique' };
    }

    const hash = Array.from(upper).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const hue = hash % 360;
    const primary = `hsl(${hue}, 88%, 64%)`;
    const secondary = `hsl(${(hue + 28) % 360}, 85%, 54%)`;

    return {
        label: raw,
        defaultTitle: `Salle ${raw}`,
        defaultSubtitle: 'Rejoignez la partie en direct',
        accent: primary,
        accentSoft: `hsla(${hue}, 88%, 60%, 0.16)`,
        border: `hsla(${hue}, 88%, 60%, 0.45)`,
        borderHover: `hsla(${hue}, 95%, 70%, 0.9)`,
        cardBg: `linear-gradient(155deg, hsla(${hue}, 50%, 18%, 0.92) 0%, rgba(10, 14, 32, 0.98) 100%)`,
        glowSpot: `radial-gradient(circle at 82% 60%, hsla(${hue}, 90%, 55%, 0.25), transparent 55%)`,
        hoverShadow: `0 22px 48px -12px hsla(${hue}, 88%, 48%, 0.35)`,
        ctaBg: `linear-gradient(90deg, ${secondary} 0%, ${primary} 100%)`,
        ctaHover: `linear-gradient(90deg, ${primary} 0%, ${secondary} 100%)`,
        ctaShadow: `0 8px 24px hsla(${hue}, 85%, 52%, 0.38)`,
        Icon: AutoAwesomeRoundedIcon,
        variant: 'custom',
    };
};

const formatAriary = (montant: number) =>
    `${new Intl.NumberFormat('fr-MG').format(montant)} Ar`;

// --- PIECE DE MONNAIE DOREE ---
const CoinStackIcon: React.FC = () => (
    <Box
        sx={{
            width: 24,
            height: 24,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #fef08a 0%, #f59e0b 65%, #b45309 100%)',
            boxShadow: '0 0 12px rgba(245, 158, 11, 0.55), inset 0 -2px 3px rgba(120, 53, 15, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            border: '1px solid rgba(254, 240, 138, 0.7)',
        }}
    >
        <MonochromePhotosRoundedIcon sx={{ fontSize: 13, color: '#78350f' }} />
    </Box>
);

// --- DECORATION VISUELLE DROITE DE LA CARTE ---
const CardArtwork: React.FC<{ variant: ThemeSalle['variant'] }> = ({ variant }) => {
    if (variant === 'debutant') {
        return (
            <Box
                sx={{
                    position: 'relative',
                    width: 112,
                    height: 104,
                    flexShrink: 0,
                    display: { xs: 'none', sm: 'block' },
                }}
            >
                {/* Boule 15 */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: 2,
                        right: 14,
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        background: 'radial-gradient(circle at 30% 30%, #c084fc, #6b21a8 80%)',
                        boxShadow: '0 6px 16px rgba(147, 51, 234, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fff',
                        fontWeight: 900,
                        fontSize: '0.78rem',
                    }}
                >
                    15
                </Box>
                {/* Boule 32 */}
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: 4,
                        right: 4,
                        width: 38,
                        height: 38,
                        borderRadius: '50%',
                        background: 'radial-gradient(circle at 30% 30%, #fde047, #ca8a04 82%)',
                        boxShadow: '0 8px 18px rgba(234, 179, 8, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#1e1b08',
                        fontWeight: 900,
                        fontSize: '0.82rem',
                    }}
                >
                    32
                </Box>
                {/* Boule principale 7 */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: 22,
                        left: 6,
                        width: 56,
                        height: 56,
                        borderRadius: '50%',
                        background: 'radial-gradient(circle at 30% 28%, #7dd3fc 0%, #2563eb 65%, #1e3a8a 100%)',
                        boxShadow: '0 10px 24px rgba(37, 99, 235, 0.55)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontWeight: 900,
                        fontSize: '1.35rem',
                        border: '1px solid rgba(255, 255, 255, 0.35)',
                    }}
                >
                    7
                </Box>
            </Box>
        );
    }

    if (variant === 'classique') {
        return (
            <Box
                sx={{
                    width: 112,
                    height: 96,
                    flexShrink: 0,
                    display: { xs: 'none', sm: 'flex' },
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                }}
            >
                <Box
                    sx={{
                        position: 'absolute',
                        width: 82,
                        height: 82,
                        borderRadius: '50%',
                        background: 'radial-gradient(circle, rgba(250, 204, 21, 0.28) 0%, transparent 72%)',
                    }}
                />
                <EmojiEventsRoundedIcon
                    sx={{
                        fontSize: 68,
                        background: 'linear-gradient(180deg, #fef08a 0%, #f59e0b 65%, #b45309 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        filter: 'drop-shadow(0 8px 16px rgba(245, 158, 11, 0.45))',
                    }}
                />
            </Box>
        );
    }

    return (
        <Box
            sx={{
                width: 112,
                height: 96,
                flexShrink: 0,
                display: { xs: 'none', sm: 'flex' },
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
            }}
        >
            <Box
                sx={{
                    position: 'absolute',
                    width: 88,
                    height: 88,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(168, 85, 247, 0.34) 0%, rgba(56, 189, 248, 0.14) 55%, transparent 75%)',
                }}
            />
            <DiamondRoundedIcon
                sx={{
                    fontSize: 70,
                    background: 'linear-gradient(135deg, #bae6fd 0%, #38bdf8 45%, #a855f7 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 8px 20px rgba(168, 85, 247, 0.55))',
                }}
            />
        </Box>
    );
};

// --- SKELETON ---
const SallesSkeleton: React.FC = () => (
    <Grid container spacing={3}>
        {Array.from({ length: 3 }).map((_, idx) => (
            <Grid size={{ xs: 12, md: 4 }} key={idx}>
                <Card
                    elevation={0}
                    sx={{
                        borderRadius: 4,
                        p: 3,
                        bgcolor: 'rgba(15, 23, 42, 0.72)',
                        border: '1px solid rgba(148, 163, 184, 0.18)',
                    }}
                >
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2.5 }}>
                        <Skeleton variant="rounded" width={92} height={28} sx={{ bgcolor: 'rgba(255,255,255,0.08)' }} />
                        <Skeleton variant="rounded" width={78} height={26} sx={{ bgcolor: 'rgba(255,255,255,0.08)' }} />
                    </Box>
                    <Skeleton variant="text" width="65%" height={36} sx={{ bgcolor: 'rgba(255,255,255,0.08)', mb: 0.5 }} />
                    <Skeleton variant="text" width="50%" height={22} sx={{ bgcolor: 'rgba(255,255,255,0.05)', mb: 2.5 }} />
                    <Skeleton variant="rounded" height={86} sx={{ bgcolor: 'rgba(255,255,255,0.05)', mb: 2.5, borderRadius: 2.5 }} />
                    <Skeleton variant="rounded" height={46} sx={{ bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 999 }} />
                </Card>
            </Grid>
        ))}
    </Grid>
);

// --- CARTE SALLE ---
interface SalleCardProps {
    salle: Salle;
    onEnter: (id: string) => void;
}

const SalleCard: React.FC<SalleCardProps> = React.memo(({ salle, onEnter }) => {
    const salleId = String(salle._id || salle.id || '');
    const isPlaying = salle.statut === 'PLAYING';
    const joueursCount = salle.nombreJoueurs ?? salle.joueurs?.length ?? 0;
    const prix = salle.prixCarton ?? 100;
    const theme = getThemeSalle(salle.type);
    const BadgeIcon = theme.Icon;

    const titre = salle.nom || theme.defaultTitle;
    const sousTitre = salle.sousTitre || salle.description || theme.defaultSubtitle;

    return (
        <Card
            elevation={0}
            sx={{
                position: 'relative',
                borderRadius: 4,
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                overflow: 'hidden',
                background: theme.cardBg,
                border: '1.5px solid',
                borderColor: theme.border,
                boxShadow: '0 14px 36px -14px rgba(0, 0, 0, 0.75)',
                transition: 'transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease',
                '&::before': {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    background: theme.glowSpot,
                    pointerEvents: 'none',
                },
                '&:hover': {
                    transform: 'translateY(-5px)',
                    borderColor: theme.borderHover,
                    boxShadow: theme.hoverShadow,
                },
            }}
        >
            <CardContent sx={{ position: 'relative', flexGrow: 1, p: { xs: 2.5, sm: 3 } }}>
                {/* Rangée badges : Type & Statut */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2.5 }}>
                    <Chip
                        icon={<BadgeIcon sx={{ fontSize: '17px !important', color: `${theme.accent} !important` }} />}
                        label={theme.label}
                        sx={{
                            height: 30,
                            px: 0.5,
                            fontWeight: 800,
                            fontSize: '0.82rem',
                            borderRadius: 2,
                            bgcolor: theme.accentSoft,
                            color: '#f8fafc',
                            border: `1px solid ${theme.border}`,
                        }}
                    />

                    <Chip
                        size="small"
                        label={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                                <Box
                                    sx={{
                                        width: 7,
                                        height: 7,
                                        borderRadius: '50%',
                                        bgcolor: isPlaying ? '#fb923c' : '#22c55e',
                                        boxShadow: isPlaying ? '0 0 8px #fb923c' : '0 0 8px #22c55e',
                                    }}
                                />
                                <span>{isPlaying ? 'En cours' : 'Ouverte'}</span>
                            </Box>
                        }
                        sx={{
                            height: 26,
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            borderRadius: 999,
                            bgcolor: isPlaying ? 'rgba(251, 146, 60, 0.14)' : 'rgba(20, 83, 45, 0.65)',
                            color: isPlaying ? '#fdba74' : '#86efac',
                            border: `1px solid ${isPlaying ? 'rgba(251, 146, 60, 0.35)' : 'rgba(74, 222, 128, 0.35)'}`,
                        }}
                    />
                </Box>

                {/* Titre + Sous-titre */}
                <Typography
                    variant="h5"
                    noWrap
                    title={titre}
                    sx={{
                        fontWeight: 800,
                        color: '#ffffff',
                        fontSize: { xs: '1.25rem', sm: '1.35rem' },
                        letterSpacing: '-0.3px',
                        mb: 0.4,
                    }}
                >
                    {titre}
                </Typography>
                <Typography
                    variant="body2"
                    noWrap
                    title={sousTitre}
                    sx={{
                        color: '#cbd5e1',
                        fontStyle: 'italic',
                        fontSize: '0.86rem',
                        mb: 2.5,
                    }}
                >
                    {sousTitre}
                </Typography>

                {/* Zone stats + illustration */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1.5,
                    }}
                >
                    <Stack spacing={1.75} sx={{ flexGrow: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                            <CoinStackIcon />
                            <Box>
                                <Typography variant="caption" sx={{ display: 'block', color: '#94a3b8', lineHeight: 1.2 }}>
                                    Prix du carton
                                </Typography>
                                <Typography
                                    variant="subtitle1"
                                    sx={{ fontWeight: 900, color: theme.accent, lineHeight: 1.3 }}
                                >
                                    {formatAriary(prix)}
                                </Typography>
                            </Box>
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                            <PeopleAltRoundedIcon sx={{ color: '#e2e8f0', fontSize: 22, flexShrink: 0 }} />
                            <Box>
                                <Typography variant="caption" sx={{ display: 'block', color: '#94a3b8', lineHeight: 1.2 }}>
                                    Joueurs
                                </Typography>
                                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#ffffff', lineHeight: 1.3 }}>
                                    {joueursCount} {joueursCount > 1 ? 'connectés' : 'connecté'}
                                </Typography>
                            </Box>
                        </Box>
                    </Stack>

                    <CardArtwork variant={theme.variant} />
                </Box>
            </CardContent>

            <CardActions sx={{ position: 'relative', px: { xs: 2.5, sm: 3 }, pb: { xs: 2.5, sm: 3 }, pt: 0.5 }}>
                <Button
                    variant="contained"
                    fullWidth
                    onClick={() => onEnter(salleId)}
                    startIcon={isPlaying ? <VisibilityRoundedIcon /> : <MeetingRoomRoundedIcon />}
                    endIcon={<Typography component="span" sx={{ fontWeight: 900, ml: 0.5 }}>&rsaquo;</Typography>}
                    sx={{
                        minHeight: 46,
                        borderRadius: 999,
                        fontWeight: 800,
                        fontSize: '0.92rem',
                        textTransform: 'none',
                        color: '#ffffff',
                        background: theme.ctaBg,
                        boxShadow: theme.ctaShadow,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                            background: theme.ctaHover,
                            boxShadow: theme.hoverShadow,
                        },
                    }}
                >
                    {isPlaying ? 'Observer la partie' : 'Rejoindre la salle'}
                </Button>
            </CardActions>
        </Card>
    );
});

// --- COMPOSANT PRINCIPAL ---
export default function Salles() {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    const { loading = false, items: salles = [], error = null } = useSelector(
        (state: RootState) => ((state as unknown as { salles?: SalleState }).salles || {}) as SalleState
    );

    useEffect(() => {
        dispatch(chargerSalles() as any).catch(() => { });
    }, [dispatch]);

    const handleEntrerSalle = useCallback(
        (salleId: string) => {
            if (salleId) navigate(`/salle/${salleId}`);
        },
        [navigate]
    );

    return (
        <Box
            sx={{
                position: 'relative',
                minHeight: '100vh',
                py: { xs: 3, md: 5 },
                overflow: 'hidden',
                bgcolor: '#050814',
                backgroundImage: `
                    radial-gradient(circle at 12% 15%, rgba(37, 99, 235, 0.28), transparent 40%),
                    radial-gradient(circle at 85% 18%, rgba(147, 51, 234, 0.25), transparent 42%),
                    radial-gradient(circle at 50% 95%, rgba(14, 165, 233, 0.18), transparent 48%)
                `,
            }}
        >
            <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1 }}>
                {/* EN-TETE */}
                <Box
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: { xs: 1.75, sm: 2.5 },
                        mb: { xs: 3.5, md: 4.5 },
                    }}
                >
                    {/* Emblème Loto */}
                    <Box
                        sx={{
                            position: 'relative',
                            width: { xs: 68, sm: 84 },
                            height: 56,
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Box
                            sx={{
                                position: 'absolute',
                                top: 2,
                                left: 2,
                                width: 24,
                                height: 24,
                                borderRadius: '50%',
                                background: 'radial-gradient(circle at 30% 30%, #7dd3fc, #1d4ed8)',
                                color: '#fff',
                                fontSize: '0.65rem',
                                fontWeight: 900,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
                            }}
                        >
                            7
                        </Box>
                        <Box
                            sx={{
                                position: 'absolute',
                                top: 0,
                                left: 22,
                                width: 26,
                                height: 26,
                                borderRadius: '50%',
                                background: 'radial-gradient(circle at 30% 30%, #fda4af, #be123c)',
                                color: '#fff',
                                fontSize: '0.68rem',
                                fontWeight: 900,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                zIndex: 1,
                                boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
                            }}
                        >
                            15
                        </Box>
                        <Box
                            sx={{
                                position: 'absolute',
                                top: 2,
                                right: 2,
                                width: 24,
                                height: 24,
                                borderRadius: '50%',
                                background: 'radial-gradient(circle at 30% 30%, #fde047, #ca8a04)',
                                color: '#1e1b08',
                                fontSize: '0.65rem',
                                fontWeight: 900,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
                            }}
                        >
                            32
                        </Box>
                        <Typography
                            sx={{
                                mt: 3.2,
                                fontWeight: 900,
                                fontSize: { xs: '1.05rem', sm: '1.25rem' },
                                letterSpacing: '0.5px',
                                background: 'linear-gradient(180deg, #fef08a 0%, #f59e0b 100%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                                filter: 'drop-shadow(0 3px 8px rgba(245, 158, 11, 0.45))',
                                zIndex: 2,
                            }}
                        >
                            LOTO
                        </Typography>
                    </Box>

                    <Box
                        sx={{
                            width: '1px',
                            height: 46,
                            bgcolor: 'rgba(148, 163, 184, 0.25)',
                            flexShrink: 0,
                        }}
                    />

                    <Box>
                        <Typography
                            variant="h4"
                            sx={{
                                fontWeight: 900,
                                color: '#ffffff',
                                letterSpacing: '-0.5px',
                                fontSize: { xs: '1.55rem', sm: '2.15rem' },
                                lineHeight: 1.15,
                            }}
                        >
                            Salons de Loto
                        </Typography>
                        <Typography
                            variant="body2"
                            sx={{
                                color: '#cbd5e1',
                                fontStyle: 'italic',
                                fontSize: { xs: '0.85rem', sm: '0.96rem' },
                                mt: 0.4,
                            }}
                        >
                            Choisissez une salle et rejoignez la partie en direct
                        </Typography>
                    </Box>
                </Box>

                {/* CONTENU PRINCIPAL */}
                {loading ? (
                    <SallesSkeleton />
                ) : error ? (
                    <Paper
                        elevation={0}
                        sx={{
                            p: 4,
                            textAlign: 'center',
                            bgcolor: 'rgba(239, 68, 68, 0.1)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            borderRadius: 4,
                        }}
                    >
                        <ErrorOutlineRoundedIcon sx={{ fontSize: 40, color: '#f87171', mb: 1 }} />
                        <Typography sx={{ color: '#fca5a5', fontWeight: 700 }}>{error}</Typography>
                    </Paper>
                ) : !salles || salles.length === 0 ? (
                    <Paper
                        elevation={0}
                        sx={{
                            p: { xs: 4, sm: 6 },
                            textAlign: 'center',
                            bgcolor: 'rgba(15, 23, 42, 0.78)',
                            border: '1px solid rgba(148, 163, 184, 0.2)',
                            borderRadius: 4,
                        }}
                    >
                        <Typography variant="h6" sx={{ color: '#f8fafc', fontWeight: 800, mb: 0.75 }}>
                            Aucune salle active
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#94a3b8' }}>
                            Aucune salle de loto n&apos;est disponible pour le moment. Revenez un peu plus tard !
                        </Typography>
                    </Paper>
                ) : (
                    <Grid container spacing={{ xs: 2.5, md: 3 }} alignItems="stretch">
                        {salles.map((salle) => (
                            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={salle._id || salle.id}>
                                <SalleCard salle={salle} onEnter={handleEntrerSalle} />
                            </Grid>
                        ))}
                    </Grid>
                )}

                {/* PIED DE PAGE D'AMBIANCE */}
                <Box
                    sx={{
                        mt: { xs: 4, md: 5 },
                        pt: 2.5,
                        borderTop: '1px solid rgba(148, 163, 184, 0.16)',
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                    }}
                >
                    <Box sx={{ display: { xs: 'none', md: 'block' }, width: 120 }} />

                    <Stack
                        direction={{ xs: 'column', sm: 'row' }}
                        spacing={{ xs: 1.5, sm: 3.5 }}
                        alignItems="center"
                        sx={{ color: '#cbd5e1', fontSize: '0.88rem', fontWeight: 600 }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                            <VerifiedUserRoundedIcon sx={{ fontSize: 18, color: '#60a5fa' }} />
                            <span>Jeu sécurisé</span>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                            <BoltRoundedIcon sx={{ fontSize: 18, color: '#facc15' }} />
                            <span>Partie en temps réel</span>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                            <EmojiEventsRoundedIcon sx={{ fontSize: 18, color: '#f59e0b' }} />
                            <span>Gagnez des lots</span>
                        </Box>
                    </Stack>

                    <Typography
                        sx={{
                            fontStyle: 'italic',
                            fontWeight: 700,
                            fontSize: '1.1rem',
                            background: 'linear-gradient(90deg, #f59e0b, #fde047)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                        }}
                    >
                        Bonne chance !
                    </Typography>
                </Box>
            </Container>
        </Box>
    );
}