import { useState, useMemo } from 'react';
import type { ChangeEvent } from 'react';

import {
    Paper,
    Typography,
    Box,
    Button,
    CircularProgress,
    Alert,
    Chip,
    Pagination
} from '@mui/material';

import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import TimerIcon from '@mui/icons-material/Timer';

import Carton from '../Carton/Carton';

// ==========================================
// TYPES TYPESCRIPT
// ==========================================

interface CartonType {
    _id?: string;
    id?: string | number;
    numeroGlobal?: number;
    prix?: number;
    [key: string]: any;
}

interface AchatCartonsProps {
    titre?: string;
    catalogue?: CartonType[];
    cartonsSelectionnes?: string[];
    loadingCatalogue?: boolean;
    achatMessage?: string;
    erreurAchat?: string;
    rebuyTimeLeft?: number;
    onToggleSelect: (id: string) => void;
    onClearSelection: () => void;
    maxCarton?: number;
    onAcheter: () => void;
    nombreCartonsPossedes?: number;
}

// ==========================================
// CONSTANTES
// ==========================================

const THEMES_DISPONIBLES = ['purple', 'blue', 'green', 'red'];

// ==========================================
// COMPOSANT
// ==========================================

export default function AchatCartons({
    titre = '',
    catalogue = [],
    cartonsSelectionnes = [],
    loadingCatalogue = false,
    achatMessage = '',
    erreurAchat = '',
    rebuyTimeLeft = 0,
    onToggleSelect,
    onClearSelection,
    maxCarton = 5,
    onAcheter,
    nombreCartonsPossedes = 0

}: AchatCartonsProps) {

    const [page, setPage] = useState<number>(1);

    const cartonsParPage = 20;

    // ==========================================
    // PAGINATION
    // ==========================================

    const totalPages = Math.ceil(catalogue.length / cartonsParPage);

    const indexDernierCarton = page * cartonsParPage;

    const indexPremierCarton = indexDernierCarton - cartonsParPage;

    const cartonsAffiches = catalogue.slice(
        indexPremierCarton,
        indexDernierCarton
    );

    // ==========================================
    // LIMITES D'ACHAT
    // ==========================================

    const cartonsRestants = Math.max(
        0,
        maxCarton - nombreCartonsPossedes
    );

    const estLimiteAtteinte =
        cartonsSelectionnes.length >= cartonsRestants;

    const limiteAchatAtteinte = cartonsRestants === 0;

    // ==========================================
    // THEMES DES CARTONS
    // ==========================================

    const mapThemesCartons = useMemo<Record<string, string>>(() => {

        const map: Record<string, string> = {};

        catalogue.forEach((carton, idx) => {

            const id = String(carton._id ?? carton.id ?? idx);

            const themeIndex =
                (Math.sin(idx * 9999 + 1) * 10000) & 0x7fffffff;

            map[id] = THEMES_DISPONIBLES[
                themeIndex % THEMES_DISPONIBLES.length
            ];

        });

        return map;

    }, [catalogue]);

    // ==========================================
    // CHANGEMENT DE PAGE
    // ==========================================

    const handlePageChange = (
        _event: ChangeEvent<unknown>,
        value: number
    ) => {

        setPage(value);

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

    };

    // ==========================================
    // CALCUL DU PRIX
    // ==========================================

    const prixUnitaire = catalogue[0]?.prix ?? 100;

    const prixTotal =
        cartonsSelectionnes.length * prixUnitaire;

    // ==========================================
    // FORMATAGE DU TEMPS
    // ==========================================

    const formaterTemps = (secondes: number): string => {

        if (!secondes || secondes <= 0) {
            return '00:00';
        }

        const m = Math.floor(secondes / 60);

        const s = secondes % 60;

        return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

    };

    // ==========================================
    // AFFICHAGE
    // ==========================================

    return (

        <Box
            sx={{
                position: 'relative',
                pb: { xs: 14, sm: 12 },
                width: '100%',
                boxSizing: 'border-box'
            }}
        >

            <Paper
                elevation={0}
                sx={{
                    p: { xs: 1.5, sm: 3, md: 4 },
                    borderRadius: '24px',
                    background: 'linear-gradient(135deg, #0b0f19 0%, #111827 50%, #0f172a 100%)',
                    border: '1px solid #1e293b',
                    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.6)',
                    color: '#f8fafc',
                    mx: 'auto',
                    maxWidth: '1200px',
                    width: '100%',
                    boxSizing: 'border-box',
                    overflow: 'hidden'
                }}
            >

                {/* HEADER */}

                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        justifyContent: 'space-between',
                        alignItems: { xs: 'flex-start', sm: 'center' },
                        gap: 1.5,
                        mb: 3
                    }}
                >

                    <Box>

                        <Typography
                            variant="h5"
                            sx={{
                                fontWeight: 900,
                                color: '#f8fafc',
                                letterSpacing: '-0.5px',
                                fontSize: { xs: '1.2rem', sm: '1.6rem' },
                                textShadow: '0 2px 10px rgba(0, 0, 0, 0.5)'
                            }}
                        >
                            {titre}
                        </Typography>

                        <Typography
                            variant="body2"
                            sx={{
                                color: '#94a3b8',
                                mt: 0.5,
                                fontSize: {
                                    xs: '0.75rem',
                                    sm: '0.875rem'
                                }
                            }}
                        >
                            Vous pouvez sélectionner jusqu'à {cartonsRestants} carton(s).
                            Limite : {maxCarton} cartons par joueur.
                        </Typography>

                    </Box>

                    {/* TIMER REBUY */}

                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            alignSelf: {
                                xs: 'stretch',
                                sm: 'auto'
                            },
                            flexWrap: 'wrap'
                        }}
                    >

                        {rebuyTimeLeft > 0 && (

                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 1,
                                    px: 2,
                                    py: 1,
                                    borderRadius: '14px',
                                    background: 'rgba(2, 132, 199, 0.15)',
                                    border: '1px solid rgba(56, 189, 248, 0.3)',
                                    animation: 'pulse 2s infinite'
                                }}
                            >

                                <TimerIcon
                                    sx={{
                                        color: '#38bdf8',
                                        fontSize: '1.2rem'
                                    }}
                                />

                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: '#38bdf8',
                                        fontWeight: 700
                                    }}
                                >
                                    Fermeture dans : {formaterTemps(rebuyTimeLeft)}
                                </Typography>

                            </Box>

                        )}

                    </Box>

                </Box>

                {/* ALERTES */}

                {achatMessage && (

                    <Alert
                        severity="success"
                        sx={{
                            mb: 2.5,
                            borderRadius: '12px',
                            bgcolor: '#064e3b',
                            color: '#a7f3d0'
                        }}
                    >
                        {achatMessage}
                    </Alert>

                )}

                {erreurAchat && (

                    <Alert
                        severity="error"
                        sx={{
                            mb: 2.5,
                            borderRadius: '12px',
                            bgcolor: '#7f1d1d',
                            color: '#fca5a5'
                        }}
                    >
                        {erreurAchat}
                    </Alert>

                )}

                {/* GRILLE */}

                {loadingCatalogue ? (

                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            py: 8
                        }}
                    >

                        <CircularProgress
                            size={44}
                            thickness={4}
                            sx={{ color: '#38bdf8' }}
                        />

                        <Typography
                            sx={{
                                color: '#94a3b8',
                                mt: 2,
                                fontWeight: 500
                            }}
                        >
                            Chargement des cartons...
                        </Typography>

                    </Box>

                ) : catalogue.length === 0 ? (

                    <Paper
                        variant="outlined"
                        sx={{
                            p: 4,
                            textAlign: 'center',
                            borderRadius: '16px',
                            bgcolor: '#1e293b',
                            borderColor: '#334155',
                            borderStyle: 'dashed'
                        }}
                    >

                        <ConfirmationNumberIcon
                            sx={{
                                fontSize: 40,
                                color: '#64748b',
                                mb: 1
                            }}
                        />

                        <Typography
                            sx={{
                                color: '#94a3b8',
                                fontWeight: 500
                            }}
                        >
                            Aucun carton disponible dans le catalogue pour le moment.
                        </Typography>

                    </Paper>

                ) : (

                    <>

                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: {
                                    xs: 'repeat(2, 1fr)',
                                    sm: 'repeat(2, 1fr)',
                                    md: 'repeat(3, 1fr)',
                                    lg: 'repeat(4, 1fr)'
                                },
                                gap: {
                                    xs: '8px',
                                    sm: '12px',
                                    md: '16px'
                                },
                                width: '100%',
                                boxSizing: 'border-box',
                                justifyItems: 'center'
                            }}
                        >

                            {cartonsAffiches.map((carton, idx) => {

                                const id = String(
                                    carton._id ?? carton.id ?? `${indexPremierCarton + idx}`
                                );

                                const isSelected =
                                    cartonsSelectionnes.includes(id);

                                const themeMelange =
                                    mapThemesCartons[id] || 'purple';

                                return (

                                    <Box
                                        key={id}
                                        sx={{ width: '100%' }}
                                    >

                                        <Carton
                                            carton={carton}
                                            titre={`N° ${carton.numeroGlobal ?? ''}`}
                                            isSelected={isSelected}
                                            estLimiteAtteinte={
                                                !isSelected &&
                                                estLimiteAtteinte
                                            }
                                            colorTheme={themeMelange}
                                            onClick={() => {

                                                if (
                                                    !isSelected &&
                                                    cartonsSelectionnes.length >= cartonsRestants
                                                ) {
                                                    return;
                                                }

                                                onToggleSelect(id);

                                            }}
                                        />

                                    </Box>

                                );

                            })}

                        </Box>

                        {/* PAGINATION */}

                        {totalPages > 1 && (

                            <Box
                                sx={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    mt: 3,
                                    mb: 1
                                }}
                            >

                                <Pagination
                                    count={totalPages}
                                    page={page}
                                    onChange={handlePageChange}
                                    size="medium"
                                    shape="rounded"
                                    sx={{
                                        '& .MuiPaginationItem-root': {
                                            color: '#94a3b8',
                                            fontWeight: 700,
                                            borderRadius: '8px',

                                            '&.Mui-selected': {
                                                backgroundColor: '#0284c7',
                                                color: '#ffffff',

                                                '&:hover': {
                                                    backgroundColor: '#0369a1'
                                                }
                                            },

                                            '&:hover': {
                                                backgroundColor: 'rgba(255, 255, 255, 0.08)'
                                            }
                                        }
                                    }}
                                />

                            </Box>

                        )}

                    </>

                )}

            </Paper>

            {/* FOOTER FLOTTANT */}

            <Box
                sx={{
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    zIndex: 1100,
                    p: { xs: 1.5, sm: 2 },
                    background: 'rgba(11, 15, 25, 0.9)',
                    backdropFilter: 'blur(16px)',
                    borderTop: '1px solid rgba(255, 255, 255, 0.1)',
                    boxShadow: '0 -10px 30px rgba(0, 0, 0, 0.5)'
                }}
            >

                <Box
                    sx={{
                        maxWidth: '1200px',
                        mx: 'auto',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1.5,
                        px: { xs: 1, sm: 2 }
                    }}
                >

                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: { xs: 1, sm: 1.5 }
                        }}
                    >

                        <Chip
                            label={`${nombreCartonsPossedes + cartonsSelectionnes.length} / ${maxCarton}`}
                            size="small"
                            sx={{
                                fontWeight: 800,
                                borderRadius: '8px',
                                bgcolor: estLimiteAtteinte
                                    ? '#2e7d32'
                                    : cartonsSelectionnes.length > 0
                                        ? '#0284c7'
                                        : '#334155',
                                color: '#ffffff',
                                fontSize: {
                                    xs: '0.75rem',
                                    sm: '0.85rem'
                                }
                            }}
                        />

                        {cartonsSelectionnes.length > 0 && (

                            <Button
                                size="small"
                                startIcon={<DeleteSweepIcon />}
                                onClick={onClearSelection}
                                sx={{
                                    color: '#f87171',
                                    bgcolor: 'rgba(239, 68, 68, 0.12)',
                                    borderRadius: '8px',
                                    px: {
                                        xs: 1,
                                        sm: 1.5
                                    },
                                    py: 0.5,
                                    fontSize: '0.75rem',
                                    fontWeight: 700,
                                    textTransform: 'none',

                                    '&:hover': {
                                        bgcolor: 'rgba(239, 68, 68, 0.25)'
                                    }
                                }}
                            >

                                <Box
                                    component="span"
                                    sx={{
                                        display: {
                                            xs: 'none',
                                            sm: 'inline'
                                        }
                                    }}
                                >
                                    Effacer
                                </Box>

                            </Button>

                        )}

                        {cartonsSelectionnes.length > 0 ? (

                            <Box>

                                <Typography
                                    variant="caption"
                                    sx={{
                                        color: '#94a3b8',
                                        display: {
                                            xs: 'none',
                                            sm: 'block'
                                        }
                                    }}
                                >
                                    Montant total
                                </Typography>

                                <Typography
                                    variant="subtitle1"
                                    sx={{
                                        fontWeight: 800,
                                        color: '#38bdf8',
                                        lineHeight: 1,
                                        fontSize: {
                                            xs: '0.95rem',
                                            sm: '1.1rem'
                                        }
                                    }}
                                >
                                    {prixTotal.toLocaleString()} Ar
                                </Typography>

                            </Box>

                        ) : (

                            <Typography
                                variant="caption"
                                sx={{
                                    color: '#64748b',
                                    display: {
                                        xs: 'none',
                                        sm: 'block'
                                    }
                                }}
                            >
                                Aucun carton sélectionné
                            </Typography>

                        )}

                    </Box>

                    {/* BOUTON ACHETER */}

                    <Button
                        variant="contained"
                        size="medium"
                        startIcon={<ShoppingCartIcon />}
                        disabled={
                            cartonsSelectionnes.length === 0 ||
                            limiteAchatAtteinte
                        }
                        onClick={onAcheter}
                        sx={{
                            py: {
                                xs: 1,
                                sm: 1.2
                            },
                            px: {
                                xs: 2.5,
                                sm: 4
                            },
                            borderRadius: '12px',
                            fontWeight: 800,
                            fontSize: {
                                xs: '0.85rem',
                                sm: '1rem'
                            },
                            textTransform: 'none',

                            background: cartonsSelectionnes.length > 0
                                ? 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)'
                                : '#334155',

                            color: cartonsSelectionnes.length > 0
                                ? '#ffffff'
                                : '#94a3b8',

                            boxShadow: cartonsSelectionnes.length > 0
                                ? '0 0 20px rgba(2, 132, 199, 0.5)'
                                : 'none',

                            transition: 'all 0.25s ease',

                            '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: '0 0 28px rgba(2, 132, 199, 0.7)'
                            }
                        }}
                    >
                        Acheter {cartonsSelectionnes.length > 0 && `(${cartonsSelectionnes.length})`}
                    </Button>

                </Box>

            </Box>

        </Box>

    );

}
