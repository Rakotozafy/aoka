import { useState, useEffect } from 'react';
import { Paper, Typography, Box, LinearProgress, Avatar } from '@mui/material';
import TimerIcon from '@mui/icons-material/Timer';
import LockOpenIcon from '@mui/icons-material/LockOpen';

const UTILISATEURS_VIRTUELS = [
    { id: 1, nom: 'Andry', avatar: 'https://i.pravatar.cc/150?img=11' },
    { id: 2, nom: 'Fara', avatar: 'https://i.pravatar.cc/150?img=5' },
    { id: 3, nom: 'Tiana', avatar: 'https://i.pravatar.cc/150?img=12' },
    { id: 4, nom: 'Rova', avatar: 'https://i.pravatar.cc/150?img=9' },
    { id: 5, nom: 'Miora', avatar: 'https://i.pravatar.cc/150?img=20' },
    { id: 6, nom: 'Mamy', avatar: 'https://i.pravatar.cc/150?img=33' }
];
interface AvatarActif {
    uniqueId: number;
    startX: number;
    startY: number;
    id: number;
    nom: string;
    avatar: string;
}
export default function CountdownSalle({
    titre = "Compte à rebours de la salle",
    tempsRestant = 0, // En secondes (ou timestamp de fin si géré avec liveState)
    cagnotteMontant = 0,
}) {
    // On gère un temps en millisecondes pour permettre l'affichage fluide des dixièmes/centièmes
    const [msRestantes, setMsRestantes] = useState(tempsRestant * 1000);
    const [avatarsActifs, setAvatarsActifs] = useState<AvatarActif[]>([]);
    // Synchronisation si le parent change le temps restant
    useEffect(() => {
        setMsRestantes(tempsRestant * 1000);
    }, [tempsRestant]);

    // Décrémentation ultra-précis toutes les 50ms pour animer les tierces en douceur
    useEffect(() => {
        if (msRestantes <= 0) return;
        const interval = setInterval(() => {
            setMsRestantes((prev) => (prev > 50 ? prev - 50 : 0));
        }, 50);
        return () => clearInterval(interval);
    }, [msRestantes]);

    // Simulation d'avatars convergents
    useEffect(() => {
        const interval = setInterval(() => {
            const userAleatoire = UTILISATEURS_VIRTUELS[Math.floor(Math.random() * UTILISATEURS_VIRTUELS.length)];
            const nouveauId = Date.now();
            const startX = Math.random() * 320 - 160;
            const startY = Math.random() * 120 - 60;

            setAvatarsActifs((prev) => [
                ...prev.slice(-5),
                { ...userAleatoire, uniqueId: nouveauId, startX, startY }
            ]);
        }, 1800);

        return () => clearInterval(interval);
    }, []);

    const cagnotteActive = cagnotteMontant;
    const repartition = {
        QUINE: Math.floor(cagnotteActive * 0.20),
        DOUBLE_QUINE: Math.floor(cagnotteActive * 0.30),
        CARTON_PLEIN: Math.floor(cagnotteActive * 0.50),
    };

    // Calculs du temps
    const secondesTotales = Math.floor(msRestantes / 1000);
    const heures = Math.floor(secondesTotales / 3600);
    const minutes = Math.floor((secondesTotales % 3600) / 60);
    const secs = secondesTotales % 60;
    // Les tierces (dixièmes et centièmes) basées sur les millisecondes restantes
    const tierces = Math.floor((msRestantes % 1000) / 10);

    const formatChiffre = (val: number) =>
        String(val).padStart(2, '0');
    // Condition pour savoir si on entre dans les 10 dernières secondes palpitantes
    const estUrgent = heures === 0 && minutes === 0 && secs <= 10;

    return (
        <Paper
            elevation={0}
            sx={{
                p: { xs: 3, sm: 4 },
                borderRadius: '24px',
                background: 'linear-gradient(135deg, #070913 0%, #0f172a 50%, #090d16 100%)',
                border: estUrgent ? '1px solid rgba(244, 63, 94, 0.6)' : '1px solid rgba(56, 189, 248, 0.15)',
                boxShadow: estUrgent ? '0 25px 60px rgba(244, 63, 94, 0.25)' : '0 25px 60px rgba(0, 0, 0, 0.7)',
                transition: 'all 0.5s ease',
                color: '#f8fafc',
                maxWidth: '620px',
                mx: 'auto',
                textAlign: 'center',
                overflow: 'hidden',
                position: 'relative'
            }}
        >
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1, mb: 2 }}>
                <TimerIcon sx={{ color: estUrgent ? '#f43f5e' : '#38bdf8', fontSize: '1.5rem', animation: estUrgent ? 'pulse 0.8s infinite' : 'none' }} />
                <Typography variant="h6" sx={{ fontWeight: 800, color: '#f8fafc', letterSpacing: '0.5px' }}>
                    {titre}
                </Typography>
            </Box>

            {/* ZONE CENTRALE COFFRE-FORT & CAGNOTTE */}
            <Box
                sx={{
                    my: 3,
                    py: 4,
                    px: 2,
                    borderRadius: '20px',
                    background: 'linear-gradient(135deg, rgba(217, 119, 6, 0.18) 0%, rgba(245, 158, 11, 0.04) 100%)',
                    border: '1px solid rgba(245, 158, 11, 0.35)',
                    boxShadow: 'inset 0 0 20px rgba(245, 158, 11, 0.1), 0 0 35px rgba(245, 158, 11, 0.15)',
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '150px'
                }}
            >
                {avatarsActifs.map((item) => (
                    <Box
                        key={item.uniqueId}
                        sx={{
                            position: 'absolute',
                            transform: `translate(${item.startX}px, ${item.startY}px)`,
                            animation: 'convergerVersCoffre 2s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                            opacity: 0,
                            zIndex: 2,
                            pointerEvents: 'none',
                            '@keyframes convergerVersCoffre': {
                                '0%': { transform: `translate(${item.startX}px, ${item.startY}px) scale(0.4)`, opacity: 0 },
                                '35%': { opacity: 0.9 },
                                '100%': { transform: 'translate(0px, 0px) scale(1)', opacity: 0 }
                            }
                        }}
                    >
                        <Avatar src={item.avatar} alt={item.nom} sx={{ width: 42, height: 42, border: '2px solid #fbbf24', boxShadow: '0 0 15px rgba(251, 191, 36, 0.9)' }} />
                    </Box>
                ))}

                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', mb: 0.8, zIndex: 3 }}>
                    <LockOpenIcon sx={{ color: '#fbbf24', fontSize: '2.4rem', filter: 'drop-shadow(0 0 15px rgba(251, 191, 36, 0.95))' }} />
                </Box>

                <Typography variant="overline" sx={{ color: '#fcd34d', fontWeight: 900, letterSpacing: '2px', zIndex: 3, fontSize: '0.75rem' }}>
                    Cagnotte de la Manche
                </Typography>

                <Typography variant="h3" sx={{ fontWeight: 900, color: '#fbbf24', textShadow: '0 0 30px rgba(251, 191, 36, 0.5)', zIndex: 3, fontSize: { xs: '2rem', sm: '2.5rem' } }}>
                    {cagnotteActive.toLocaleString()} <Box component="span" sx={{ fontSize: '1.2rem', fontWeight: 700 }}>Ar</Box>
                </Typography>
            </Box>

            {/* --- SECTION RÉPARTITION DE LA CAGNOTTE --- */}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, gap: 1.5, mb: 3.5 }}>
                <Box sx={{ p: 2, borderRadius: '14px', background: 'rgba(15, 23, 42, 0.85)', border: '1px solid rgba(56, 189, 248, 0.25)', textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 700, display: 'block', mb: 0.5 }}>QUINE (20%)</Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#38bdf8' }}>{(repartition.QUINE || 0).toLocaleString()} Ar</Typography>
                </Box>
                <Box sx={{ p: 2, borderRadius: '14px', background: 'rgba(15, 23, 42, 0.85)', border: '1px solid rgba(56, 189, 248, 0.25)', textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 700, display: 'block', mb: 0.5 }}>DOUBLE QUINE (30%)</Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#38bdf8' }}>{(repartition.DOUBLE_QUINE || 0).toLocaleString()} Ar</Typography>
                </Box>
                <Box sx={{ p: 2, borderRadius: '14px', background: 'rgba(15, 23, 42, 0.85)', border: '1px solid rgba(56, 189, 248, 0.25)', textAlign: 'center' }}>
                    <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 700, display: 'block', mb: 0.5 }}>CARTON PLEIN (50%)</Typography>
                    <Typography variant="subtitle1" sx={{ fontWeight: 800, color: '#38bdf8' }}>{(repartition.CARTON_PLEIN || 0).toLocaleString()} Ar</Typography>
                </Box>
            </Box>

            <Typography variant="body2" sx={{ mb: 2, color: '#cbd5e1', fontWeight: 500 }}>
                {estUrgent ? "🔥 Le jeu va démarrer imminemment !" : "Ouverture des achats / Début du tirage dans :"}
            </Typography>

            {/* BLOCS DE COMPTE À REBOURS AVEC TIERCES DYNAMIQUES */}
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 1.5, mb: 3.5 }}>
                {heures > 0 && (
                    <Box sx={{ p: 2, bgcolor: '#111827', borderRadius: '14px', minWidth: '70px', border: '1px solid #1e293b' }}>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: '#38bdf8' }}>{formatChiffre(heures)}</Typography>
                        <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>Heures</Typography>
                    </Box>
                )}
                {(heures > 0 || minutes > 0) && (
                    <Box sx={{ p: 2, bgcolor: '#111827', borderRadius: '14px', minWidth: '70px', border: '1px solid #1e293b' }}>
                        <Typography variant="h4" sx={{ fontWeight: 800, color: '#38bdf8' }}>{formatChiffre(minutes)}</Typography>
                        <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>Minutes</Typography>
                    </Box>
                )}

                {/* Secondes */}
                <Box sx={{ p: 2, bgcolor: estUrgent ? 'rgba(244, 63, 94, 0.15)' : '#111827', borderRadius: '14px', minWidth: '75px', border: estUrgent ? '1px solid #f43f5e' : '1px solid #1e293b', transition: 'all 0.3s' }}>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: estUrgent ? '#f43f5e' : '#38bdf8' }}>{formatChiffre(secs)}</Typography>
                    <Typography variant="caption" sx={{ color: '#94a3b8', fontWeight: 600 }}>Secondes</Typography>
                </Box>

                {/* TIERCES (Millièmes / Centièmes) affichées en mode palpitant sous les 10 secondes */}
                <Box sx={{ p: 2, bgcolor: 'rgba(244, 63, 94, 0.2)', borderRadius: '14px', minWidth: '65px', border: '1px solid rgba(244, 63, 94, 0.5)', animation: estUrgent ? 'pulse 0.5s infinite alternate' : 'none' }}>
                    <Typography variant="h4" sx={{ fontWeight: 900, color: '#f43f5e', fontFamily: 'monospace' }}>
                        .{formatChiffre(tierces)}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#fca5a5', fontWeight: 700 }}>Tierces</Typography>
                </Box>
            </Box>

            <Box sx={{ width: '100%', px: 1 }}>
                <LinearProgress
                    variant="indeterminate"
                    sx={{
                        height: '6px',
                        borderRadius: '4px',
                        bgcolor: '#1e293b',
                        '& .MuiLinearProgress-bar': {
                            background: estUrgent ? 'linear-gradient(90deg, #e11d48, #f43f5e)' : 'linear-gradient(90deg, #0284c7, #38bdf8)'
                        }
                    }}
                />
            </Box>
        </Paper>
    );
}