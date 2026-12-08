import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

const THEMES = {
    purple: { border: '#7e57c2', emptyBg: '#7e57c2', text: '#4527a0' },
    blue: { border: '#42a5f5', emptyBg: '#42a5f5', text: '#1565c0' },
    green: { border: '#66bb6a', emptyBg: '#66bb6a', text: '#2e7d32' },
    red: { border: '#ef5350', emptyBg: '#ef5350', text: '#c62828' }
};

const THEME_KEYS = ['purple', 'blue', 'green', 'red'];

export default function Carton({
    carton,
    titre,
    isSelected,
    estLimiteAtteinte, // Boolean : true si cartonsSelectionnes.length >= 5
    onClick,
    colorTheme,
    numerosTires = []
}) {
    const themeKey = colorTheme || THEME_KEYS[(carton?.numeroGlobal || 0) % THEME_KEYS.length];
    const theme = THEMES[themeKey] || THEMES.purple;

    let rawGrille = carton?.grille || carton?.cartonId?.grille || [];
    if (typeof rawGrille === 'string') {
        try { rawGrille = JSON.parse(rawGrille); } catch (e) { rawGrille = []; }
    }
    const cases = Array.isArray(rawGrille) ? rawGrille.flat(2) : [];
    const numeroGlobal = carton?.numeroGlobal || carton?.cartonId?.numeroGlobal;

    // LOGIQUE VISUELLE EXPLICITE
    let doitEtreGrise = false;

    if (estLimiteAtteinte) {
        // Quand 5 est atteint : Seuls les sélectionnés sont en couleur, TOUS les autres sont grisés
        doitEtreGrise = !isSelected;
    } else {
        // De 1 à 4 : Les sélectionnés sont en gris léger avec le "V", les non-sélectionnés restent en couleur
        doitEtreGrise = isSelected;
    }

    return (
        <Paper
            elevation={isSelected ? 4 : 1}
            onClick={(!estLimiteAtteinte || isSelected) ? onClick : undefined}
            sx={{
                p: { xs: '3px', sm: '5px', md: '6px' },
                borderRadius: '8px',
                cursor: (estLimiteAtteinte && !isSelected) ? 'not-allowed' : onClick ? 'pointer' : 'default',
                bgcolor: '#ffffff',
                border: `2px solid ${isSelected ? '#2e7d32' : theme.border}`,
                filter: doitEtreGrise ? 'grayscale(100%) opacity(0.55)' : 'none',
                transition: 'all 0.25s ease',
                width: '100%',
                boxSizing: 'border-box',
                position: 'relative',
                '&:hover': (onClick && (!estLimiteAtteinte || isSelected)) ? { transform: 'translateY(-2px)' } : {}
            }}
        >
            {/* ICÔNE "V" VERT DE SÉLECTION */}
            {isSelected && (
                <Box
                    sx={{
                        position: 'absolute',
                        top: -6,
                        right: -6,
                        bgcolor: '#ffffff',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 5,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.4)'
                    }}
                >
                    <CheckCircleIcon sx={{ color: '#2e7d32', fontSize: { xs: '1.2rem', sm: '1.4rem' } }} />
                </Box>
            )}

            {/* Grille 3x9 */}
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(9, 1fr)',
                    gap: { xs: '1.5px', sm: '2.5px', md: '3px' },
                    p: { xs: '1.5px', sm: '2.5px', md: '3px' },
                    bgcolor: '#fafafa',
                    border: `1px solid ${isSelected ? '#2e7d32' : theme.border}`,
                    borderRadius: '5px',
                    width: '100%',
                    boxSizing: 'border-box'
                }}
            >
                {cases.length > 0 ? (
                    cases.map((valeur, index) => {
                        const estVide = valeur === null || valeur === 0 || valeur === undefined || valeur === '';
                        const estTire = !estVide && numerosTires.includes(Number(valeur));

                        return (
                            <Box
                                key={index}
                                sx={{
                                    aspectRatio: '0.8',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    p: { xs: '0px', sm: '1px 2px' },
                                    bgcolor: estVide
                                        ? theme.emptyBg
                                        : estTire
                                            ? '#ffe082'
                                            : '#ffffff',
                                    borderRadius: '2px',
                                    border: `1px solid ${estVide ? 'transparent' : '#e0e0e0'}`,
                                    boxSizing: 'border-box',
                                    userSelect: 'none',
                                    overflow: 'hidden'
                                }}
                            >
                                {!estVide && (
                                    <>
                                        <Typography
                                            sx={{
                                                fontWeight: '800',
                                                fontSize: { xs: '0.65rem', sm: '0.85rem', md: '1rem' },
                                                color: '#212121',
                                                lineHeight: 1.1,
                                                mt: 'auto',
                                                mb: 'auto'
                                            }}
                                        >
                                            {valeur}
                                        </Typography>

                                        <Typography
                                            sx={{
                                                alignSelf: 'flex-end',
                                                fontSize: { xs: '0.4rem', sm: '0.5rem' },
                                                fontWeight: '600',
                                                color: '#9e9e9e',
                                                lineHeight: 1,
                                                pr: '1px',
                                                pb: '1px'
                                            }}
                                        >
                                            {valeur}
                                        </Typography>
                                    </>
                                )}
                            </Box>
                        );
                    })
                ) : (
                    <Typography variant="body2" sx={{ gridColumn: 'span 9', textAlign: 'center', py: 1 }}>
                        Grille indisponible
                    </Typography>
                )}
            </Box>

            {/* Identifiant N° X */}
            {(titre || numeroGlobal) && (
                <Box sx={{ textAlign: 'center', mt: 0.3 }}>
                    <Typography
                        sx={{
                            fontWeight: '700',
                            color: isSelected ? '#2e7d32' : '#9e9e9e',
                            fontSize: { xs: '0.48rem', sm: '0.52rem' },
                            lineHeight: 1
                        }}
                    >
                        {titre || `N° ${numeroGlobal}`}
                    </Typography>
                </Box>
            )}
        </Paper>
    );
}