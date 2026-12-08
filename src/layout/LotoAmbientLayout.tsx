import React from 'react';
import { Box } from '@mui/material';

interface LotoAmbientLayoutProps {
    children: React.ReactNode;
}

export const LotoAmbientLayout: React.FC<LotoAmbientLayoutProps> = ({ children }) => {
    return (
        <Box
            sx={{
                position: 'relative',
                minHeight: '100vh',
                width: '100%',
                overflowX: 'hidden',
                bgcolor: '#050816',
                backgroundImage: `
                    radial-gradient(circle at 12% 14%, rgba(37, 99, 235, 0.34) 0%, transparent 42%),
                    radial-gradient(circle at 86% 18%, rgba(147, 51, 234, 0.32) 0%, transparent 44%),
                    radial-gradient(circle at 52% 55%, rgba(14, 165, 233, 0.14) 0%, transparent 55%),
                    radial-gradient(circle at 82% 88%, rgba(245, 158, 11, 0.18) 0%, transparent 45%),
                    radial-gradient(circle at 15% 92%, rgba(124, 58, 237, 0.28) 0%, transparent 45%)
                `,
            }}
        >
            {/* COUCHE DECORATIVE FIXE EN ARRIERE-PLAN */}
            <Box
                aria-hidden="true"
                sx={{
                    position: 'fixed',
                    inset: 0,
                    pointerEvents: 'none',
                    zIndex: 0,
                    overflow: 'hidden',
                }}
            >
                {/* Carte / Grille de loto inclinée en haut à droite (7, 15, 23, 32, 18) */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: { xs: -30, md: -18 },
                        right: { xs: '5%', md: '21%' },
                        transform: 'rotate(-14deg)',
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 56px)',
                        gap: '6px',
                        p: 1.5,
                        borderRadius: 3,
                        bgcolor: 'rgba(15, 23, 54, 0.45)',
                        border: '1px solid rgba(99, 102, 241, 0.22)',
                        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.45)',
                        opacity: 0.55,
                    }}
                >
                    {['7', '15', '23', '32', '', '18', '', '44'].map((num, i) => (
                        <Box
                            key={i}
                            sx={{
                                height: 46,
                                borderRadius: 1.5,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: num ? 'rgba(59, 130, 246, 0.14)' : 'rgba(15, 23, 42, 0.35)',
                                border: '1px solid rgba(129, 140, 248, 0.18)',
                                color: 'rgba(199, 210, 254, 0.5)',
                                fontWeight: 900,
                                fontSize: '1.25rem',
                            }}
                        >
                            {num}
                        </Box>
                    ))}
                </Box>

                {/* Carte / Grille de loto en bas au centre */}
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: -35,
                        left: '34%',
                        transform: 'rotate(-12deg)',
                        display: { xs: 'none', md: 'grid' },
                        gridTemplateColumns: 'repeat(4, 52px)',
                        gap: '6px',
                        p: 1.5,
                        borderRadius: 3,
                        bgcolor: 'rgba(15, 23, 54, 0.35)',
                        border: '1px solid rgba(56, 189, 248, 0.14)',
                        opacity: 0.35,
                    }}
                >
                    {['12', '', '29', '41', '5', '19', '', '37'].map((num, i) => (
                        <Box
                            key={i}
                            sx={{
                                height: 42,
                                borderRadius: 1.5,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                bgcolor: 'rgba(30, 41, 82, 0.3)',
                                border: '1px solid rgba(99, 102, 241, 0.14)',
                                color: 'rgba(148, 163, 184, 0.35)',
                                fontWeight: 800,
                                fontSize: '1.1rem',
                            }}
                        >
                            {num}
                        </Box>
                    ))}
                </Box>

                {/* Traînée lumineuse dorée / magenta en haut à droite */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: 70,
                        right: -60,
                        width: 460,
                        height: 140,
                        borderRadius: '50%',
                        border: '2px solid rgba(251, 191, 36, 0.25)',
                        boxShadow: '0 0 60px rgba(245, 158, 11, 0.22), inset 0 0 40px rgba(192, 38, 211, 0.25)',
                        transform: 'rotate(-14deg)',
                    }}
                />

                {/* Médaille étoile dorée flottante en haut à droite */}
                <Box
                    sx={{
                        position: 'absolute',
                        top: { xs: 78, md: 68 },
                        right: { xs: '8%', md: '21%' },
                        width: 58,
                        height: 58,
                        borderRadius: '50%',
                        background: 'radial-gradient(circle at 32% 28%, #fef08a 0%, #f59e0b 65%, #92400e 100%)',
                        boxShadow: '0 0 30px rgba(245, 158, 11, 0.5)',
                        display: { xs: 'none', sm: 'flex' },
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#fef9c3',
                        fontSize: '1.75rem',
                        border: '2px solid rgba(254, 240, 138, 0.65)',
                        opacity: 0.9,
                    }}
                >
                    ★
                </Box>

                {/* Boules décoratives en bas à gauche (15 et 7) */}
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: -24,
                        left: -14,
                        width: 84,
                        height: 84,
                        borderRadius: '50%',
                        background: 'radial-gradient(circle at 32% 30%, #f0abfc 0%, #9333ea 65%, #3b0764 100%)',
                        boxShadow: '0 0 35px rgba(168, 85, 247, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontWeight: 900,
                        fontSize: '1.45rem',
                        transform: 'rotate(-15deg)',
                        opacity: 0.9,
                    }}
                >
                    15
                </Box>
                <Box
                    sx={{
                        position: 'absolute',
                        bottom: -26,
                        left: 58,
                        width: 66,
                        height: 66,
                        borderRadius: '50%',
                        background: 'radial-gradient(circle at 32% 30%, #7dd3fc 0%, #2563eb 65%, #172554 100%)',
                        boxShadow: '0 0 28px rgba(37, 99, 235, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ffffff',
                        fontWeight: 900,
                        fontSize: '1.2rem',
                        opacity: 0.9,
                    }}
                >
                    7
                </Box>
            </Box>

            {/* CONTENU DE LA PAGE */}
            <Box sx={{ position: 'relative', zIndex: 1 }}>
                {children}
            </Box>
        </Box>
    );
};

export default LotoAmbientLayout;