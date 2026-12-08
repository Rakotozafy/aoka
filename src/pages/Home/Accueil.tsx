import React, { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    Avatar,
    BottomNavigation,
    BottomNavigationAction,
    Box,
    Button,
    Chip,
    Container,
    Divider,
    Grid,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { alpha, keyframes } from '@mui/material/styles';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CardGiftcardRoundedIcon from '@mui/icons-material/CardGiftcardRounded';
import CasinoRoundedIcon from '@mui/icons-material/CasinoRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import ExtensionRoundedIcon from '@mui/icons-material/ExtensionRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import SportsEsportsRoundedIcon from '@mui/icons-material/SportsEsportsRounded';
import StyleRoundedIcon from '@mui/icons-material/StyleRounded';
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded';

import type { RootState } from '../../Redux/store';
import { useSalleLive } from '../../hooks/useSalleLive';

type BottomTab = 'jeux' | 'transaction' | 'profile';

interface JoueurLive {
    id?: string;
    _id?: string;
    pseudo?: string;
    nom?: string;
}

interface PopularGameCard {
    id: string;
    title: string;
    tagline: string;
    available: boolean;
    route?: string;
    cardBg: string;
    borderColor: string;
    accentColor: string;
    badge?: string;
    visual: 'loto' | 'domino' | 'carte' | 'autre';
}

const NEON_CYAN = '#00e5ff';
const NEON_BLUE = '#3b82f6';
const VIVID_GREEN = '#10b981';
const VIVID_RED = '#f43f5e';
const VIVID_PURPLE = '#a855f7';
const HIGHLIGHT_YELLOW = '#facc15';

// Grille officielle Loto 90 (3 lignes x 9 colonnes, 5 numéros par ligne, incluant 19, 23 et 28)
const REAL_LOTO_CARD_ROWS: ReadonlyArray<ReadonlyArray<number | null>> = [
    [null, 16, 23, 35, 44, null, 60, null, 88],
    [3, 19, null, null, null, 56, 66, null, 90],
    [8, null, 28, 42, 54, null, null, 70, null],
];

const MARKED_YELLOW_NUMBERS = new Set<number>([19, 23, 28]);

const floatSlow = keyframes`
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-6px) rotate(2deg); }
`;

const pulseDot = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(1.4); }
`;

const POPULAR_GAMES: PopularGameCard[] = [
    {
        id: 'loto',
        title: 'Loto',
        tagline: 'Tirez les bons numéros !',
        available: true,
        route: '/salles',
        cardBg: 'linear-gradient(165deg, #1d6fe8 0%, #0d3b8c 55%, #07193b 100%)',
        borderColor: '#38bdf8',
        accentColor: NEON_CYAN,
        badge: 'EN DIRECT',
        visual: 'loto',
    },
    {
        id: 'domino',
        title: 'Domino',
        tagline: 'Posez vos dominos !',
        available: false,
        cardBg: 'linear-gradient(165deg, #16a34a 0%, #0f6b3e 55%, #07291b 100%)',
        borderColor: '#34d399',
        accentColor: VIVID_GREEN,
        visual: 'domino',
    },
    {
        id: 'carte',
        title: 'Carte',
        tagline: 'Affrontez vos adversaires !',
        available: false,
        cardBg: 'linear-gradient(165deg, #e11d48 0%, #881337 55%, #2b0916 100%)',
        borderColor: '#fb7185',
        accentColor: VIVID_RED,
        visual: 'carte',
    },
    {
        id: 'autres',
        title: 'Autres Jeux',
        tagline: 'Et bien plus encore...',
        available: false,
        cardBg: 'linear-gradient(165deg, #9333ea 0%, #581c87 55%, #1e0b36 100%)',
        borderColor: '#c084fc',
        accentColor: VIVID_PURPLE,
        visual: 'autre',
    },
];

const HERO_BALLS = [
    {
        num: 19,
        size: { xs: 50, sm: 58 },
        left: { xs: '4%', sm: '6%' },
        bottom: 8,
        delay: 0,
        bg: 'radial-gradient(circle at 30% 28%, #93c5fd 0%, #2563eb 55%, #1e3a8a 100%)',
        glow: NEON_BLUE,
    },
    {
        num: 23,
        size: { xs: 56, sm: 66 },
        left: { xs: '36%', sm: '38%' },
        bottom: 2,
        delay: 250,
        bg: 'radial-gradient(circle at 30% 28%, #fda4af 0%, #e11d48 55%, #881337 100%)',
        glow: VIVID_RED,
    },
    {
        num: 28,
        size: { xs: 50, sm: 58 },
        right: { xs: '4%', sm: '6%' },
        bottom: 10,
        delay: 500,
        bg: 'radial-gradient(circle at 30% 28%, #a5f3fc 0%, #0284c7 55%, #082f49 100%)',
        glow: NEON_CYAN,
    },
];

const RealLotoTicket = React.memo(function RealLotoTicket() {
    return (
        <Box
            sx={{
                width: { xs: 252, sm: 296 },
                p: 0.75,
                borderRadius: 2.5,
                transform: 'rotate(-5deg) translateY(-8px)',
                background: 'linear-gradient(135deg, #38bdf8 0%, #2563eb 50%, #0284c7 100%)',
                boxShadow: `0 16px 34px rgba(0, 0, 0, 0.6), 0 0 24px ${alpha(NEON_CYAN, 0.35)}`,
                border: '1.5px solid rgba(255, 255, 255, 0.85)',
            }}
        >
            <Box
                sx={{
                    p: 0.5,
                    borderRadius: 2,
                    bgcolor: '#ffffff',
                    border: '1.5px solid #1d4ed8',
                }}
            >
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(9, 1fr)',
                        gap: '3px',
                    }}
                >
                    {REAL_LOTO_CARD_ROWS.map((row, rowIdx) =>
                        row.map((num, colIdx) => {
                            const isEmpty = num === null;
                            const isHighlighted = num !== null && MARKED_YELLOW_NUMBERS.has(num);

                            return (
                                <Box
                                    key={`${rowIdx}-${colIdx}`}
                                    sx={{
                                        height: { xs: 34, sm: 39 },
                                        borderRadius: '4px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        position: 'relative',
                                        background: isEmpty
                                            ? '#1d4ed8'
                                            : isHighlighted
                                                ? `linear-gradient(145deg, #fef08a 0%, ${HIGHLIGHT_YELLOW} 60%, #eab308 100%)`
                                                : '#ffffff',
                                        border: isEmpty
                                            ? '1px solid #1e40af'
                                            : isHighlighted
                                                ? '1.5px solid #ca8a04'
                                                : '1px solid #1d4ed8',
                                        boxShadow: isEmpty
                                            ? 'inset 0 0 8px rgba(3, 17, 28, 0.35)'
                                            : isHighlighted
                                                ? `0 0 10px ${alpha(HIGHLIGHT_YELLOW, 0.8)}`
                                                : 'none',
                                    }}
                                >
                                    {!isEmpty && (
                                        <>
                                            <Typography
                                                component="span"
                                                sx={{
                                                    fontWeight: 900,
                                                    fontSize: { xs: '0.82rem', sm: '0.96rem' },
                                                    lineHeight: 1,
                                                    color: isHighlighted ? '#1e1b4b' : '#0f172a',
                                                    letterSpacing: '-0.03em',
                                                }}
                                            >
                                                {num}
                                            </Typography>
                                            <Typography
                                                component="span"
                                                sx={{
                                                    fontSize: '0.46rem',
                                                    fontWeight: 800,
                                                    lineHeight: 1,
                                                    color: isHighlighted ? '#713f12' : '#475569',
                                                    mt: '2px',
                                                }}
                                            >
                                                {num}
                                            </Typography>
                                        </>
                                    )}
                                </Box>
                            );
                        })
                    )}
                </Box>
            </Box>
        </Box>
    );
});

const HeroArtwork = React.memo(function HeroArtwork() {
    return (
        <Box
            sx={{
                position: 'relative',
                height: { xs: 185, sm: 215 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                userSelect: 'none',
            }}
        >
            <RealLotoTicket />

            {HERO_BALLS.map((ball) => (
                <Box
                    key={ball.num}
                    sx={{
                        position: 'absolute',
                        left: ball.left,
                        right: ball.right,
                        bottom: ball.bottom,
                        width: ball.size,
                        height: ball.size,
                        borderRadius: '50%',
                        display: 'grid',
                        placeItems: 'center',
                        fontWeight: 900,
                        fontSize: { xs: '1.05rem', sm: '1.25rem' },
                        color: '#0f172a',
                        background: ball.bg,
                        border: '2px solid rgba(255,255,255,0.92)',
                        boxShadow: `0 10px 24px rgba(0, 0, 0, 0.55), 0 0 20px ${alpha(ball.glow, 0.55)}`,
                        animation: `${floatSlow} 3.4s ease-in-out ${ball.delay}ms infinite`,
                    }}
                >
                    <Box
                        sx={{
                            width: '62%',
                            height: '62%',
                            borderRadius: '50%',
                            bgcolor: 'rgba(255, 255, 255, 0.95)',
                            display: 'grid',
                            placeItems: 'center',
                        }}
                    >
                        {ball.num}
                    </Box>
                </Box>
            ))}
        </Box>
    );
});

const GameTileVisual = React.memo(function GameTileVisual({ type }: { type: PopularGameCard['visual'] }) {
    if (type === 'loto') {
        const balls = [
            { num: 19, bg: 'radial-gradient(circle at 30% 28%, #93c5fd 0%, #2563eb 65%)' },
            { num: 23, bg: 'radial-gradient(circle at 30% 28%, #fda4af 0%, #e11d48 65%)' },
            { num: 28, bg: 'radial-gradient(circle at 30% 28%, #a5f3fc 0%, #0284c7 65%)' },
        ];

        return (
            <Stack direction="row" spacing={0.85} sx={{
                alignItems: 'center',
                justifyContent: 'space-between',
                py: 1.5
            }}>

                {balls.map((b, idx) => (
                    <Box
                        key={b.num}
                        sx={{
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            display: 'grid',
                            placeItems: 'center',
                            fontWeight: 900,
                            fontSize: '0.88rem',
                            color: '#0f172a',
                            background: b.bg,
                            border: '1.5px solid #ffffff',
                            boxShadow: '0 6px 16px rgba(0,0,0,0.45)',
                            transform: idx === 1 ? 'translateY(-5px) scale(1.08)' : 'none',
                        }}
                    >
                        <Box
                            sx={{
                                width: '64%',
                                height: '64%',
                                borderRadius: '50%',
                                bgcolor: 'rgba(255,255,255,0.95)',
                                display: 'grid',
                                placeItems: 'center',
                            }}
                        >
                            {b.num}
                        </Box>
                    </Box>
                ))}
            </Stack>
        );
    }

    if (type === 'domino') {
        return (
            <Box sx={{ py: 1.5, display: 'grid', placeItems: 'center' }}>
                <Box
                    sx={{
                        width: 58,
                        height: 58,
                        borderRadius: 3,
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: 'rgba(255, 255, 255, 0.16)',
                        border: '1.5px solid rgba(255, 255, 255, 0.45)',
                        color: '#ecfdf5',
                        boxShadow: '0 8px 18px rgba(0, 0, 0, 0.35)',
                    }}
                >
                    <ExtensionRoundedIcon sx={{ fontSize: 32 }} />
                </Box>
            </Box>
        );
    }

    if (type === 'carte') {
        return (
            <Box sx={{ py: 1.5, display: 'grid', placeItems: 'center' }}>
                <Box
                    sx={{
                        width: 58,
                        height: 58,
                        borderRadius: 3,
                        display: 'grid',
                        placeItems: 'center',
                        bgcolor: 'rgba(255, 255, 255, 0.16)',
                        border: '1.5px solid rgba(255, 255, 255, 0.45)',
                        color: '#ffe4e6',
                        boxShadow: '0 8px 18px rgba(0, 0, 0, 0.35)',
                    }}
                >
                    <StyleRoundedIcon sx={{ fontSize: 32 }} />
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ py: 1.5, display: 'grid', placeItems: 'center' }}>
            <Box
                sx={{
                    width: 58,
                    height: 58,
                    borderRadius: 3,
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: 'rgba(255, 255, 255, 0.16)',
                    border: '1.5px solid rgba(255, 255, 255, 0.45)',
                    color: '#f3e8ff',
                    boxShadow: '0 8px 18px rgba(0, 0, 0, 0.35)',
                }}
            >
                <SportsEsportsRoundedIcon sx={{ fontSize: 32 }} />
            </Box>
        </Box>
    );
});

export default function Accueil() {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<BottomTab>('jeux');

    const currentUser = useSelector((state: RootState) => {
        const root = state as unknown as {
            auth?: { utilisateur?: { _id?: string; id?: string }; user?: { _id?: string; id?: string } };
            authReducer?: { utilisateur?: { _id?: string; id?: string }; user?: { _id?: string; id?: string } };
        };
        const slice = root.auth ?? root.authReducer;
        return slice?.utilisateur ?? slice?.user;
    });

    const liveState = useSalleLive('accueil_general');
    const joueurs: JoueurLive[] = liveState?.joueurs ?? [];
    const connected = Boolean(liveState?.connected);
    const nombreJoueurs = liveState?.nombreJoueurs ?? joueurs.length;
    const currentUserId = currentUser?._id ?? currentUser?.id;

    const handleTabChange = useCallback((_: React.SyntheticEvent, newValue: BottomTab) => {
        setActiveTab(newValue);
    }, []);

    const handlePlayGame = useCallback(
        (route?: string) => {
            if (route) navigate(route);
        },
        [navigate]
    );

    const activePlayersPreview = useMemo(() => joueurs.slice(0, 4), [joueurs]);

    return (
        <Box
            sx={{
                minHeight: '100vh',
                color: '#f8fafc',
                bgcolor: '#050816',
                backgroundImage: `
                    radial-gradient(circle at 15% 0%, ${alpha(NEON_BLUE, 0.25)}, transparent 42%),
                    radial-gradient(circle at 85% 8%, ${alpha(VIVID_PURPLE, 0.22)}, transparent 44%),
                    radial-gradient(circle at 50% 100%, ${alpha(NEON_CYAN, 0.14)}, transparent 50%)
                `,
                pb: { xs: 10, sm: 11 },
            }}
        >
            <Container maxWidth="xl" sx={{ pt: { xs: 2, sm: 3.5 } }}>
                {activeTab === 'jeux' && (
                    <Grid container spacing={{ xs: 2.5, md: 3 }} sx={{ alignItems: 'stretch' }}                    >
                        {/* Colonne gauche */}
                        <Grid size={{ xs: 12, lg: 9 }}>
                            <Stack spacing={{ xs: 3, sm: 3.5 }}>
                                {/* Bannière Héro */}
                                <Box
                                    sx={{
                                        position: 'relative',
                                        overflow: 'hidden',
                                        borderRadius: { xs: 4, md: 5 },
                                        p: { xs: 2.75, sm: 4, md: 4.5 },
                                        background: 'linear-gradient(125deg, #0b2563 0%, #1d4ed8 48%, #0c2a6e 100%)',
                                        border: `1.5px solid ${alpha(NEON_CYAN, 0.5)}`,
                                        boxShadow: `0 0 36px ${alpha(NEON_BLUE, 0.35)}, 0 22px 50px rgba(0, 0, 0, 0.65)`,
                                    }}
                                >
                                    <Grid container spacing={2} sx={{ alignItems: "center" }} >
                                        <Grid size={{ xs: 12, md: 6 }}>
                                            <Stack spacing={1.75}>
                                                <Typography
                                                    variant="h3"
                                                    component="h1"
                                                    sx={{
                                                        fontWeight: 900,
                                                        fontSize: { xs: '1.75rem', sm: '2.35rem', md: '2.6rem' },
                                                        lineHeight: 1.08,
                                                        color: '#ffffff',
                                                    }}
                                                >
                                                    Bienvenue sur{' '}
                                                    <Box
                                                        component="span"
                                                        sx={{
                                                            display: 'block',
                                                            fontSize: { xs: '2.1rem', sm: '2.75rem', md: '3rem' },
                                                            color: NEON_CYAN,
                                                            textShadow: `0 0 22px ${alpha(NEON_CYAN, 0.65)}`,
                                                        }}
                                                    >
                                                        Loto Arena !
                                                    </Box>
                                                </Typography>

                                                <Typography
                                                    variant="body1"
                                                    sx={{
                                                        color: '#e0f2fe',
                                                        fontSize: { xs: '0.95rem', sm: '1.05rem' },
                                                        maxWidth: 420,
                                                    }}
                                                >
                                                    Votre plateforme de jeux en ligne pour vous divertir partout, à tout moment !
                                                </Typography>

                                                <Box sx={{ pt: 0.5 }}>
                                                    <Button
                                                        variant="contained"
                                                        size="large"
                                                        startIcon={<PlayArrowRoundedIcon />}
                                                        onClick={() => handlePlayGame('/salles')}
                                                        sx={{
                                                            px: 3.5,
                                                            py: 1.25,
                                                            borderRadius: 99,
                                                            fontWeight: 900,
                                                            fontSize: '0.98rem',
                                                            textTransform: 'none',
                                                            color: '#03111c',
                                                            background: `linear-gradient(135deg, ${NEON_CYAN} 0%, #38bdf8 60%, #60a5fa 100%)`,
                                                            boxShadow: `0 0 24px ${alpha(NEON_CYAN, 0.6)}`,
                                                            '&:hover': {
                                                                background: `linear-gradient(135deg, #67e8f9 0%, ${NEON_CYAN} 70%, #93c5fd 100%)`,
                                                                transform: 'translateY(-2px)',
                                                                boxShadow: `0 0 32px ${alpha(NEON_CYAN, 0.85)}`,
                                                            },
                                                            transition: 'all 180ms ease',
                                                        }}
                                                    >
                                                        Jouer maintenant
                                                    </Button>
                                                </Box>
                                            </Stack>
                                        </Grid>

                                        <Grid size={{ xs: 12, md: 6 }}>
                                            <HeroArtwork />
                                        </Grid>
                                    </Grid>
                                </Box>

                                {/* Section Nos Jeux Populaires */}
                                <Box>
                                    <Stack
                                        direction="row"

                                        sx={{
                                            alignItems: "center",
                                            justifyContent: "space-between", mb: 2
                                        }}
                                    >
                                        <Stack direction="row" sx={{ alignItems: "center" }} spacing={1.25}>
                                            <Box
                                                sx={{
                                                    width: 34,
                                                    height: 34,
                                                    borderRadius: 2,
                                                    display: 'grid',
                                                    placeItems: 'center',
                                                    bgcolor: alpha(NEON_CYAN, 0.16),
                                                    border: `1px solid ${alpha(NEON_CYAN, 0.45)}`,
                                                    color: NEON_CYAN,
                                                }}
                                            >
                                                <CasinoRoundedIcon fontSize="small" />
                                            </Box>
                                            <Typography variant="h6" sx={{ fontWeight: 900, color: "#ffffff" }} >
                                                Nos Jeux Populaires
                                            </Typography>
                                        </Stack>

                                        <Button
                                            size="small"
                                            endIcon={<ArrowForwardRoundedIcon fontSize="small" />}
                                            onClick={() => handlePlayGame('/salles')}
                                            sx={{
                                                color: NEON_CYAN,
                                                fontWeight: 700,
                                                textTransform: 'none',
                                            }}
                                        >
                                            Voir tous
                                        </Button>
                                    </Stack>

                                    <Grid container spacing={2}>
                                        {POPULAR_GAMES.map((game) => (
                                            <Grid key={game.id} size={{ xs: 6, sm: 6, md: 3 }}>
                                                <Box
                                                    sx={{
                                                        position: 'relative',
                                                        height: '100%',
                                                        borderRadius: 4,
                                                        p: { xs: 2, sm: 2.25 },
                                                        background: game.cardBg,
                                                        border: `1.5px solid ${alpha(
                                                            game.borderColor,
                                                            game.available ? 0.85 : 0.55
                                                        )}`,
                                                        boxShadow: game.available
                                                            ? `0 0 28px ${alpha(NEON_CYAN, 0.35)}, 0 14px 30px rgba(0, 0, 0, 0.55)`
                                                            : `0 12px 26px rgba(0, 0, 0, 0.5), 0 0 16px ${alpha(game.accentColor, 0.2)}`,
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        textAlign: 'center',
                                                        transition: 'transform 180ms ease, box-shadow 180ms ease',
                                                        '&:hover': game.available
                                                            ? {
                                                                transform: 'translateY(-4px)',
                                                                boxShadow: `0 0 36px ${alpha(NEON_CYAN, 0.5)}`,
                                                            }
                                                            : undefined,
                                                    }}
                                                >
                                                    {game.badge && (
                                                        <Chip
                                                            label={game.badge}
                                                            size="small"
                                                            sx={{
                                                                position: 'absolute',
                                                                top: 10,
                                                                right: 10,
                                                                height: 20,
                                                                fontSize: '0.62rem',
                                                                fontWeight: 900,
                                                                bgcolor: NEON_CYAN,
                                                                color: '#03111c',
                                                            }}
                                                        />
                                                    )}

                                                    <GameTileVisual type={game.visual} />

                                                    <Box sx={{ my: 1 }}>
                                                        <Typography
                                                            variant="h6"
                                                            sx={{
                                                                fontWeight: 900,
                                                                fontSize: { xs: '1.1rem', sm: '1.25rem' },
                                                                color: '#ffffff',
                                                                lineHeight: 1.15,
                                                                textShadow: '0 2px 10px rgba(0,0,0,0.45)',
                                                            }}
                                                        >
                                                            {game.title}
                                                        </Typography>
                                                        <Typography
                                                            variant="caption"
                                                            sx={{
                                                                display: 'block',
                                                                color: '#f1f5f9',
                                                                opacity: 0.92,
                                                                mt: 0.4,
                                                                lineHeight: 1.3,
                                                            }}
                                                        >
                                                            {game.tagline}
                                                        </Typography>
                                                    </Box>

                                                    <Button
                                                        fullWidth
                                                        size="small"
                                                        variant="contained"
                                                        disabled={!game.available}
                                                        startIcon={
                                                            game.available ? (
                                                                <PlayArrowRoundedIcon />
                                                            ) : (
                                                                <LockRoundedIcon fontSize="small" />
                                                            )
                                                        }
                                                        onClick={() => handlePlayGame(game.route)}
                                                        sx={{
                                                            mt: 1,
                                                            py: 0.85,
                                                            borderRadius: 99,
                                                            fontWeight: 900,
                                                            textTransform: 'none',
                                                            color: '#03111c',
                                                            background: game.available
                                                                ? `linear-gradient(135deg, ${NEON_CYAN} 0%, #38bdf8 60%, #60a5fa 100%)`
                                                                : 'rgba(15, 23, 42, 0.55)',
                                                            boxShadow: game.available
                                                                ? `0 0 18px ${alpha(NEON_CYAN, 0.55)}`
                                                                : 'none',
                                                            '&.Mui-disabled': {
                                                                color: '#e2e8f0',
                                                                bgcolor: 'rgba(15, 23, 42, 0.55)',
                                                                border: '1px solid rgba(255, 255, 255, 0.25)',
                                                            },
                                                        }}
                                                    >
                                                        {game.available ? 'Jouer' : 'Bientôt'}
                                                    </Button>
                                                </Box>
                                            </Grid>
                                        ))}
                                    </Grid>
                                </Box>
                            </Stack>
                        </Grid>

                        {/* Colonne latérale droite */}
                        <Grid size={{ xs: 12, lg: 3 }}>
                            <Stack spacing={2.5} sx={{ height: "100%" }} >

                                <Box
                                    sx={{
                                        p: 2.5,
                                        borderRadius: 4,
                                        bgcolor: '#0c1326',
                                        border: `1.5px solid ${alpha(NEON_CYAN, 0.35)}`,
                                        boxShadow: '0 14px 32px rgba(0, 0, 0, 0.55)',
                                    }}
                                >
                                    <Stack
                                        direction="row"
                                        sx={{
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            mb: 1.25,
                                        }}
                                    >
                                        <Typography
                                            variant="subtitle1"
                                            sx={{
                                                fontWeight: 800,
                                                color: '#ffffff',
                                            }}
                                        >
                                            En ligne maintenant
                                        </Typography>

                                        <Box
                                            sx={{
                                                width: 10,
                                                height: 10,
                                                borderRadius: '50%',
                                                bgcolor: connected ? '#34d399' : '#f43f5e',
                                                boxShadow: connected ? '0 0 12px #34d399' : 'none',
                                                animation: connected ? `${pulseDot} 1.8s infinite` : 'none',
                                            }}
                                        />
                                    </Stack>

                                    <Stack
                                        direction="row"
                                        sx={{
                                            alignItems: 'center',
                                            gap: 1.25,
                                        }}
                                    >
                                        <PeopleAltRoundedIcon sx={{ color: NEON_CYAN }} />

                                        <Typography
                                            variant="h6"
                                            sx={{
                                                fontWeight: 900,
                                                color: '#e0f2fe',
                                            }}
                                        >
                                            {nombreJoueurs} {nombreJoueurs > 1 ? 'joueurs' : 'joueur'}
                                        </Typography>
                                    </Stack>

                                    <Divider
                                        sx={{
                                            my: 2,
                                            borderColor: 'rgba(255, 255, 255, 0.1)',
                                        }}
                                    />

                                    <Stack
                                        direction="row"
                                        sx={{
                                            alignItems: 'center',
                                            gap: 1,
                                            mb: 1.5,
                                        }}
                                    >
                                        <EmojiEventsRoundedIcon
                                            sx={{
                                                color: NEON_CYAN,
                                                fontSize: 20,
                                            }}
                                        />

                                        <Typography
                                            variant="subtitle2"
                                            sx={{
                                                fontWeight: 800,
                                                color: '#f8fafc',
                                            }}
                                        >
                                            Joueurs dans le salon
                                        </Typography>
                                    </Stack>

                                    {activePlayersPreview.length === 0 ? (
                                        <Typography
                                            variant="body2"
                                            sx={{ color: '#94a3b8' }}
                                        >
                                            En attente d&apos;autres joueurs...
                                        </Typography>
                                    ) : (
                                        <Stack spacing={1}>
                                            {activePlayersPreview.map((joueur, idx) => {
                                                const playerId = joueur.id ?? joueur._id;
                                                const name = joueur.pseudo || joueur.nom || 'Joueur';

                                                const isMe =
                                                    Boolean(currentUserId && playerId) &&
                                                    String(currentUserId) === String(playerId);

                                                return (
                                                    <Stack
                                                        key={playerId ?? `${name}-${idx}`}
                                                        direction="row"
                                                        sx={{
                                                            alignItems: 'center',
                                                            justifyContent: 'space-between',
                                                            px: 1.25,
                                                            py: 0.75,
                                                            borderRadius: 2.5,
                                                            bgcolor: isMe
                                                                ? alpha(NEON_CYAN, 0.18)
                                                                : '#141e38',
                                                            border: `1px solid ${alpha(
                                                                isMe ? NEON_CYAN : NEON_BLUE,
                                                                isMe ? 0.55 : 0.25
                                                            )}`,
                                                        }}
                                                    >
                                                        <Stack
                                                            direction="row"
                                                            sx={{
                                                                minWidth: 0,
                                                                alignItems: 'center',
                                                                gap: 1,
                                                            }}
                                                        >
                                                            <Avatar
                                                                sx={{
                                                                    width: 26,
                                                                    height: 26,
                                                                    fontSize: '0.75rem',
                                                                    fontWeight: 900,
                                                                    bgcolor: isMe ? NEON_CYAN : '#2563eb',
                                                                    color: isMe ? '#03111c' : '#ffffff',
                                                                }}
                                                            >
                                                                {name[0]?.toUpperCase() || 'J'}
                                                            </Avatar>

                                                            <Typography
                                                                variant="body2"
                                                                noWrap
                                                                sx={{
                                                                    fontWeight: 700,
                                                                }}
                                                            >
                                                                {name}
                                                            </Typography>
                                                        </Stack>

                                                        {isMe && (
                                                            <Chip
                                                                label="Toi"
                                                                size="small"
                                                                sx={{
                                                                    height: 18,
                                                                    fontSize: '0.65rem',
                                                                    fontWeight: 800,
                                                                    bgcolor: NEON_CYAN,
                                                                    color: '#03111c',
                                                                }}
                                                            />
                                                        )}
                                                    </Stack>
                                                );
                                            })}
                                        </Stack>
                                    )}
                                </Box>


                                {/* Carte Récompenses violet / bleu néon */}
                                <Box
                                    sx={{
                                        flex: 1,
                                        p: 2.75,
                                        borderRadius: 4,
                                        textAlign: 'center',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        background: 'linear-gradient(155deg, #6d28d9 0%, #3b0764 55%, #0c1b4d 100%)',
                                        border: `1.5px solid ${alpha('#c084fc', 0.6)}`,
                                        boxShadow: `0 0 28px ${alpha(VIVID_PURPLE, 0.3)}, 0 14px 30px rgba(0, 0, 0, 0.55)`,
                                    }}
                                >
                                    <Typography
                                        variant="h6"
                                        sx={{
                                            fontWeight: 900,
                                            color: NEON_CYAN,
                                            lineHeight: 1.15,
                                            textShadow: `0 0 16px ${alpha(NEON_CYAN, 0.5)}`,
                                        }}
                                    >
                                        Gagnez des récompenses !
                                    </Typography>

                                    <Box
                                        sx={{
                                            my: 2,
                                            width: 68,
                                            height: 68,
                                            borderRadius: '50%',
                                            display: 'grid',
                                            placeItems: 'center',
                                            background: `radial-gradient(circle, ${alpha(NEON_CYAN, 0.35)}, ${alpha(VIVID_PURPLE, 0.25)})`,
                                            border: `1.5px solid ${alpha(NEON_CYAN, 0.7)}`,
                                            boxShadow: `0 0 24px ${alpha(NEON_CYAN, 0.45)}`,
                                        }}
                                    >
                                        <CardGiftcardRoundedIcon sx={{ fontSize: 34, color: NEON_CYAN }} />
                                    </Box>

                                    <Typography variant="body2" sx={{ color: '#f3e8ff', mb: 2 }}>
                                        Participez aux parties de Loto et remportez des gains !
                                    </Typography>

                                    <Button
                                        fullWidth
                                        variant="contained"
                                        endIcon={<ArrowForwardRoundedIcon />}
                                        onClick={() => handlePlayGame('/salles')}
                                        sx={{
                                            py: 1,
                                            borderRadius: 99,
                                            fontWeight: 900,
                                            textTransform: 'none',
                                            color: '#03111c',
                                            background: `linear-gradient(135deg, ${NEON_CYAN} 0%, #38bdf8 60%, #60a5fa 100%)`,
                                            boxShadow: `0 0 22px ${alpha(NEON_CYAN, 0.5)}`,
                                        }}
                                    >
                                        Rejoindre une salle
                                    </Button>
                                </Box>
                            </Stack>
                        </Grid>
                    </Grid>
                )}

                {activeTab === 'transaction' && (
                    <Box
                        sx={{
                            p: { xs: 3, sm: 4 },
                            borderRadius: 4,
                            bgcolor: '#0c1326',
                            border: `1.5px solid ${alpha(NEON_CYAN, 0.38)}`,
                        }}
                    >
                        <Typography variant="h5" sx={{ fontWeight: 900, color: "#ffffff" }} gutterBottom>
                            Transaction
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#bae6fd' }}>
                            Historique des dépôts, retraits et mises de jeu.
                        </Typography>
                    </Box>
                )}

                {activeTab === 'profile' && (
                    <Box
                        sx={{
                            p: { xs: 3, sm: 4 },
                            borderRadius: 4,
                            bgcolor: '#0c1326',
                            border: `1.5px solid ${alpha(VIVID_PURPLE, 0.45)}`,
                        }}
                    >
                        <Typography variant="h5" sx={{ fontWeight: 900, color: "#ffffff" }} gutterBottom>
                            Profile
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#e9d5ff' }}>
                            Paramètres du compte et préférences de jeu.
                        </Typography>
                    </Box>
                )}
            </Container>

            {/* Barre d'onglets fixe en bas : Jeux - Transaction - Profile */}
            <Paper
                elevation={12}
                sx={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    zIndex: 20,
                    bgcolor: alpha('#050918', 0.96),
                    backdropFilter: 'blur(20px)',
                    borderTop: `1px solid ${alpha(NEON_CYAN, 0.35)}`,
                    boxShadow: `0 -8px 32px ${alpha(NEON_BLUE, 0.25)}`,
                    borderRadius: 0,
                }}
            >
                <BottomNavigation
                    value={activeTab}
                    onChange={handleTabChange}
                    showLabels
                    sx={{
                        height: { xs: 68, sm: 74 },
                        bgcolor: 'transparent',
                        '& .MuiBottomNavigationAction-root': {
                            color: '#64748b',
                            fontWeight: 700,
                            minWidth: 0,
                            '&.Mui-selected': {
                                color: NEON_CYAN,
                                '& .MuiSvgIcon-root': {
                                    filter: `drop-shadow(0 0 10px ${alpha(NEON_CYAN, 0.85)})`,
                                },
                            },
                        },
                        '& .MuiBottomNavigationAction-label': {
                            fontSize: { xs: '0.72rem', sm: '0.8rem' },
                            fontWeight: 700,
                            '&.Mui-selected': {
                                fontSize: { xs: '0.76rem', sm: '0.85rem' },
                                fontWeight: 800,
                            },
                        },
                    }}
                >
                    <BottomNavigationAction
                        label="Jeux"
                        value="jeux"
                        icon={<SportsEsportsRoundedIcon />}
                    />
                    <BottomNavigationAction
                        label="Transaction"
                        value="transaction"
                        icon={<SwapHorizRoundedIcon />}
                    />
                    <BottomNavigationAction
                        label="Profile"
                        value="profile"
                        icon={<PersonRoundedIcon />}
                    />
                </BottomNavigation>
            </Paper>
        </Box>
    );
}