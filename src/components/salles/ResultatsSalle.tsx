
import {
    useEffect,
    useMemo,
    useState,
    useCallback,
    useRef
} from 'react';

import { useDispatch, useSelector } from 'react-redux';

import {
    Typography,
    Box,
    Avatar,
    CircularProgress,
    Alert,
    IconButton
} from '@mui/material';

import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';

import Carton from '../Carton/Carton';
import { chargerCartonsGagnants } from '../../Redux/Actions/cartonAction.js';

interface ResultatsSalleProps {
    resultat: any;
    utilisateursMap?: Map<string, { pseudo?: string; avatar?: string }>;
    manche?: any[];
    salleId?: string;
    mancheId?: string;
}

const CATEGORIES_CONFIG = [
    {
        key: 'QUINE',
        label: 'Quine',
        accentColor: '#38bdf8',
        glow: 'rgba(56, 189, 248, 0.25)',
        border: 'rgba(56, 189, 248, 0.4)',
        gradientBg: 'radial-gradient(ellipse at top, rgba(56, 189, 248, 0.12) 0%, rgba(15, 23, 42, 0.6) 80%)'
    },
    {
        key: 'CARTON_PLEIN',
        label: 'Carton Plein',
        accentColor: '#34d399',
        glow: 'rgba(52, 211, 153, 0.3)',
        border: 'rgba(52, 211, 153, 0.4)',
        gradientBg: 'radial-gradient(ellipse at top, rgba(52, 211, 153, 0.15) 0%, rgba(15, 23, 42, 0.6) 80%)'
    },
    {
        key: 'DOUBLE_QUINE',
        label: 'Double Quine',
        accentColor: '#fbbf24',
        glow: 'rgba(251, 191, 36, 0.25)',
        border: 'rgba(251, 191, 36, 0.4)',
        gradientBg: 'radial-gradient(ellipse at top, rgba(251, 191, 36, 0.12) 0%, rgba(15, 23, 42, 0.6) 80%)'
    },
];

export default function ResultatsSalle({
    resultat,
    utilisateursMap,
    manche = [],
    salleId,
    mancheId
}: ResultatsSalleProps) {

    const dispatch = useDispatch<any>();

    const { cartonsGagnants, loading, error } = useSelector(
        (state: any) => state.cartons
    );

    const [currentIndex, setCurrentIndex] = useState(1);

    const idSalle = useMemo(
        () =>
            salleId ??
            resultat?.salle?._id ??
            resultat?.salleId ??
            manche?.[0]?.salle?._id ??
            manche?.[0]?.salle,
        [salleId, resultat, manche]
    );

    const idManche = useMemo(
        () =>
            mancheId ??
            resultat?.manche?._id ??
            resultat?.mancheId ??
            manche?.[0]?.manche?._id ??
            manche?.[0]?.manche,
        [mancheId, resultat, manche]
    );

    useEffect(() => {
        if (idSalle && idManche) {
            dispatch(
                chargerCartonsGagnants(
                    String(idSalle),
                    String(idManche)
                )
            );
        }
    }, [dispatch, idSalle, idManche]);

    const donneesReduxCorrespondent = Boolean(
        cartonsGagnants?.manche?._id &&
        idManche &&
        String(cartonsGagnants.manche._id) === String(idManche)
    );

    const resultatAffiche = donneesReduxCorrespondent
        ? cartonsGagnants
        : resultat;

    const numerosTires = useMemo(
        () => resultatAffiche?.numerosTires ?? [],
        [resultatAffiche?.numerosTires]
    );

    const gagnants = useMemo(
        () => resultatAffiche?.gagnants ?? [],
        [resultatAffiche?.gagnants]
    );

    const gagnantsParCategorie = useMemo(() => {
        const groupes: Record<string, any[]> = {
            QUINE: [],
            DOUBLE_QUINE: [],
            CARTON_PLEIN: []
        };

        gagnants.forEach((g: any) => {
            const type = String(g.type ?? '').toUpperCase();

            if (groupes[type]) {
                groupes[type].push(g);
            }
        });

        return groupes;
    }, [gagnants]);

    const handlePrev = useCallback(
        () => setCurrentIndex((prev) =>
            prev === 0 ? CATEGORIES_CONFIG.length - 1 : prev - 1
        ),
        []
    );

    const handleNext = useCallback(
        () => setCurrentIndex((prev) =>
            prev === CATEGORIES_CONFIG.length - 1 ? 0 : prev + 1
        ),
        []
    );

    if (!resultat && !cartonsGagnants) return null;

    const categorieActuelle = CATEGORIES_CONFIG[currentIndex];

    const listeGagnantsActuels =
        gagnantsParCategorie[categorieActuelle.key] ?? [];

    const plusieursResultats = listeGagnantsActuels.length > 1;

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: plusieursResultats ? '1100px' : '600px',
                mx: 'auto',
                p: { xs: 0.5, sm: 2 },
                position: 'relative',
                transition: 'max-width 0.3s ease'
            }}
        >
            {loading && (
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: 1.5,
                        py: 3
                    }}
                >
                    <CircularProgress
                        size={20}
                        sx={{ color: '#38bdf8' }}
                    />

                    <Typography
                        variant="caption"
                        sx={{
                            color: '#94a3b8',
                            fontSize: '0.75rem',
                            fontWeight: 600
                        }}
                    >
                        Chargement...
                    </Typography>
                </Box>
            )}

            {error && !donneesReduxCorrespondent && (
                <Alert
                    severity="error"
                    variant="filled"
                    sx={{
                        mb: 2,
                        borderRadius: '12px',
                        fontSize: '0.75rem'
                    }}
                >
                    {error}
                </Alert>
            )}

            <Box
                sx={{
                    position: 'relative',
                    width: '100%',
                    mx: 'auto'
                }}
            >
                <IconButton
                    onClick={handlePrev}
                    size="small"
                    aria-label="Précédent"
                    sx={{
                        position: 'absolute',
                        left: { xs: -10, sm: -35 },
                        top: '50%',
                        transform: 'translateY(-50%)',
                        zIndex: 3,
                        color: '#fff',
                        bgcolor: 'rgba(15, 23, 42, 0.95)',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                        '&:hover': {
                            bgcolor: 'rgba(30, 41, 59, 0.95)',
                            color: categorieActuelle.accentColor
                        }
                    }}
                >
                    <ChevronLeftRoundedIcon />
                </IconButton>

                <IconButton
                    onClick={handleNext}
                    size="small"
                    aria-label="Suivant"
                    sx={{
                        position: 'absolute',
                        right: { xs: -10, sm: -35 },
                        top: '50%',
                        transform: 'translateY(-50%)',
                        zIndex: 3,
                        color: '#fff',
                        bgcolor: 'rgba(15, 23, 42, 0.95)',
                        border: '1px solid rgba(255, 255, 255, 0.15)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                        '&:hover': {
                            bgcolor: 'rgba(30, 41, 59, 0.95)',
                            color: categorieActuelle.accentColor
                        }
                    }}
                >
                    <ChevronRightRoundedIcon />
                </IconButton>

                <Box
                    sx={{
                        borderRadius: '16px',
                        background: categorieActuelle.gradientBg,
                        border: `1px solid ${categorieActuelle.border}`,
                        p: { xs: 1, sm: 2.5 },
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.4)',
                        transition: 'all 0.4s ease',
                        width: '100%'
                    }}
                >
                    <CategorieSection
                        categorie={categorieActuelle}
                        listeGagnants={listeGagnantsActuels}
                        manche={manche}
                        numerosTires={numerosTires}
                        utilisateursMap={utilisateursMap}
                        loading={loading}
                    />
                </Box>
            </Box>
        </Box>
    );
}

/* Sous-composant principal */
function CategorieSection({
    categorie,
    listeGagnants,
    manche,
    numerosTires,
    utilisateursMap,
    loading
}: any) {

    const plusieursResultats = listeGagnants.length > 1;

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                width: '100%'
            }}
        >
            <Typography
                variant="subtitle1"
                sx={{
                    color: categorie.accentColor,
                    fontWeight: 800,
                    textAlign: 'center',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    fontSize: '1.1rem'
                }}
            >
                {categorie.label}
            </Typography>

            {listeGagnants.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Typography
                        variant="caption"
                        sx={{
                            color: '#64748b',
                            fontStyle: 'italic',
                            display: 'block',
                            fontSize: '0.85rem'
                        }}
                    >
                        {loading ? 'Recherche...' : 'Aucun gagnant'}
                    </Typography>
                </Box>
            ) : (
                <Box
                    sx={{
                        display: {
                            xs: 'flex',
                            md: plusieursResultats ? 'grid' : 'flex'
                        },
                        gridTemplateColumns: {
                            md: 'repeat(2, 1fr)'
                        },
                        flexDirection: {
                            xs: 'column',
                            md: 'column'
                        },
                        gap: 2,
                        width: '100%'
                    }}
                >
                    {listeGagnants.map((g: any, i: number) => {
                        const userId =
                            typeof g.utilisateur === 'object'
                                ? g.utilisateur?._id
                                : g.utilisateur;

                        const joueur =
                            utilisateursMap?.get(String(userId ?? '')) ?? {};

                        const pseudo =
                            g.detailsCarton?.utilisateur?.pseudo ??
                            joueur.pseudo ??
                            `Joueur ...${String(userId ?? '').slice(-4)}`;

                        const avatar =
                            g.detailsCarton?.utilisateur?.avatar ??
                            joueur.avatar;

                        const cartonsIds =
                            Array.isArray(g.cartons) && g.cartons.length > 0
                                ? g.cartons
                                : [g.carton].filter(Boolean);

                        return (
                            <JoueurCartonCard
                                key={g._id ?? `${userId}-${categorie.key}-${i}`}
                                g={g}
                                categorie={categorie}
                                pseudo={pseudo}
                                avatar={avatar}
                                cartonsIds={cartonsIds}
                                manche={manche}
                                numerosTires={numerosTires}
                            />
                        );
                    })}
                </Box>
            )}
        </Box>
    );
}

/* Composant pour gérer un joueur et le glissement tactile/souris */
function JoueurCartonCard({
    g,
    categorie,
    pseudo,
    avatar,
    cartonsIds,
    manche,
    numerosTires
}: any) {

    const [cartonIndex, setCartonIndex] = useState(0);

    const plusieursCartons = cartonsIds.length > 1;

    // Gestion du swipe tactile et souris
    const touchStartX = useRef<number | null>(null);
    const touchEndX = useRef<number | null>(null);

    const minSwipeDistance = 45;

    const onTouchStart = (e: React.TouchEvent) => {
        touchEndX.current = null;
        touchStartX.current = e.targetTouches[0].clientX;
    };

    const onTouchMove = (e: React.TouchEvent) => {
        touchEndX.current = e.targetTouches[0].clientX;
    };

    const onTouchEnd = () => {
        if (
            touchStartX.current === null ||
            touchEndX.current === null
        ) return;

        const distance = touchStartX.current - touchEndX.current;

        if (distance > minSwipeDistance) {
            setCartonIndex((prev) =>
                prev === cartonsIds.length - 1 ? 0 : prev + 1
            );
        } else if (distance < -minSwipeDistance) {
            setCartonIndex((prev) =>
                prev === 0 ? cartonsIds.length - 1 : prev - 1
            );
        }

        touchStartX.current = null;
        touchEndX.current = null;
    };

    const onMouseDown = (e: React.MouseEvent) => {
        touchEndX.current = null;
        touchStartX.current = e.clientX;
    };

    const onMouseMove = (e: React.MouseEvent) => {
        if (touchStartX.current !== null) {
            touchEndX.current = e.clientX;
        }
    };

    const onMouseUp = () => {
        if (
            touchStartX.current === null ||
            touchEndX.current === null
        ) {
            touchStartX.current = null;
            touchEndX.current = null;
            return;
        }

        const distance = touchStartX.current - touchEndX.current;

        if (distance > minSwipeDistance) {
            setCartonIndex((prev) =>
                prev === cartonsIds.length - 1 ? 0 : prev + 1
            );
        } else if (distance < -minSwipeDistance) {
            setCartonIndex((prev) =>
                prev === 0 ? cartonsIds.length - 1 : prev - 1
            );
        }

        touchStartX.current = null;
        touchEndX.current = null;
    };

    const currentCartonId = cartonsIds[cartonIndex];

    const details =
        String(g.carton) === String(currentCartonId)
            ? g.detailsCarton
            : null;

    const cartonManche = manche.find(
        (c: any) =>
            String(c?._id) === String(currentCartonId) ||
            String(c?.cartonId?._id) === String(currentCartonId)
    );

    const grille =
        details?.grille ??
        cartonManche?.cartonId?.grille ??
        cartonManche?.grille;

    const numeroGlobal =
        details?.numeroGlobal ??
        cartonManche?.cartonId?.numeroGlobal ??
        cartonManche?.numeroGlobal ??
        '—';

    return (
        <Box
            sx={{
                borderRadius: '14px',
                border: '1px solid rgba(255, 255, 255, 0.07)',
                background: 'rgba(8, 12, 22, 0.75)',
                backdropFilter: 'blur(10px)',
                p: 2,
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between'
            }}
        >
            <Box>
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 1.5,
                        pb: 1,
                        borderBottom: '1px solid rgba(255,255,255,0.05)'
                    }}
                >
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.2,
                            minWidth: 0
                        }}
                    >
                        <Avatar
                            src={avatar}
                            sx={{
                                width: 38,
                                height: 38,
                                bgcolor: '#0284c7',
                                fontSize: '0.85rem',
                                fontWeight: 900,
                                border: `2px solid ${categorie.accentColor}`,
                                boxShadow: `0 0 8px ${categorie.glow}`
                            }}
                        >
                            {!avatar && pseudo.charAt(0).toUpperCase()}
                        </Avatar>

                        <Box sx={{ minWidth: 0 }}>
                            <Typography
                                variant="body2"
                                noWrap
                                sx={{
                                    color: '#f8fafc',
                                    fontWeight: 800,
                                    fontSize: '1rem'
                                }}
                            >
                                {pseudo}
                            </Typography>
                        </Box>
                    </Box>

                    <Box
                        sx={{
                            px: 1.5,
                            py: 0.5,
                            borderRadius: '8px',
                            background: 'linear-gradient(135deg, rgba(52, 211, 153, 0.2), rgba(16, 185, 129, 0.05))',
                            border: '1px solid rgba(52, 211, 153, 0.4)',
                            textAlign: 'right'
                        }}
                    >
                        <Typography
                            variant="caption"
                            sx={{
                                color: '#34d399',
                                fontWeight: 900,
                                fontSize: '0.9rem',
                                display: 'block'
                            }}
                        >
                            +{Number(g.montant ?? 0).toLocaleString('fr-FR')} Ar
                        </Typography>
                    </Box>
                </Box>

                {/* Zone de glissement tactile et souris */}
                <Box
                    onTouchStart={onTouchStart}
                    onTouchMove={onTouchMove}
                    onTouchEnd={onTouchEnd}
                    onMouseDown={onMouseDown}
                    onMouseMove={onMouseMove}
                    onMouseUp={onMouseUp}
                    onMouseLeave={onMouseUp}
                    sx={{
                        position: 'relative',
                        width: '100%',
                        cursor: plusieursCartons ? 'grab' : 'default',
                        userSelect: 'none'
                    }}
                >
                    {Array.isArray(grille) ? (
                        <Box
                            sx={{
                                borderRadius: '10px',
                                overflow: 'hidden',
                                bgcolor: 'rgba(0, 0, 0, 0.5)',
                                border: '1px solid rgba(255, 255, 255, 0.05)',
                                p: 1,
                                width: 'fit-content',
                                mx: 'auto'
                            }}
                        >
                            <Carton
                                carton={{
                                    _id: String(cartonManche?._id ?? currentCartonId),
                                    numeroGlobal,
                                    grille
                                }}
                                titre={`Carton n° ${numeroGlobal} (${cartonIndex + 1}/${cartonsIds.length})`}
                                isSelected={false}
                                estLimiteAtteinte={false}
                                onClick={undefined}
                                colorTheme={undefined}
                                numerosTires={numerosTires}
                            />
                        </Box>
                    ) : (
                        <Alert
                            severity="warning"
                            variant="outlined"
                            sx={{
                                fontSize: '0.7rem',
                                py: 0.2,
                                color: '#fbbf24',
                                borderColor: 'rgba(251, 191, 36, 0.3)'
                            }}
                        >
                            Grille indisponible
                        </Alert>
                    )}

                    {/* Indicateur visuel des points */}
                    {plusieursCartons && (
                        <Box
                            sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                gap: 1,
                                mt: 1
                            }}
                        >
                            {cartonsIds.map((_: any, idx: number) => (
                                <Box
                                    key={idx}
                                    sx={{
                                        width: idx === cartonIndex ? 16 : 6,
                                        height: 6,
                                        borderRadius: '3px',
                                        bgcolor: idx === cartonIndex
                                            ? categorie.accentColor
                                            : 'rgba(255, 255, 255, 0.2)',
                                        transition: 'all 0.3s ease'
                                    }}
                                />
                            ))}
                        </Box>
                    )}
                </Box>
            </Box>
        </Box>
    );
}
