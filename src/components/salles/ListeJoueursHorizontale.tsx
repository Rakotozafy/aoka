import { useState } from 'react';
import {
    Box, Typography, Avatar, Badge, Dialog, DialogTitle,
    DialogContent, IconButton, Tooltip, Paper
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ConfirmationNumberIcon from '@mui/icons-material/ConfirmationNumber';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Carton from '../Carton/Carton';

interface JoueurLive {
    _id: string;
    pseudo?: string;
    avatar?: string | null;
    cartons?: any[];
    partagerCartons?: boolean;
}

interface ListeJoueursProps {
    joueurs: JoueurLive[];
    nombreJoueurs: number;
}

export default function ListeJoueursHorizontale({ joueurs = [], nombreJoueurs = 0 }: ListeJoueursProps) {
    const [joueurSelectionne, setJoueurSelectionne] = useState<JoueurLive | null>(null);

    const handleClicJoueur = (joueur: JoueurLive) => {
        // On ouvre la modal uniquement si le partage est autorisé (true ou indéfini selon votre logique de base)
        if (joueur.partagerCartons !== false) {
            setJoueurSelectionne(joueur);
        }
    };

    return (
        <Paper
            elevation={0}
            sx={{
                p: { xs: 1.5, sm: 2 },
                mb: 2.5,
                borderRadius: '16px',
                background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.85) 0%, rgba(30, 41, 59, 0.75) 100%)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255, 255, 255, 0.07)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
            }}
        >
            {/* En-tête compact */}
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5, px: 0.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: '#f8fafc', fontSize: '0.875rem', letterSpacing: '0.3px' }}>
                        👥 Joueurs en ligne
                    </Typography>
                    <Box component="span" sx={{ px: 1, py: 0.2, borderRadius: '6px', bgcolor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', fontSize: '0.7rem', fontWeight: 700, border: '1px solid rgba(56, 189, 248, 0.3)' }}>
                        {nombreJoueurs}
                    </Box>
                </Box>
                <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.75rem', display: { xs: 'none', sm: 'block' } }}>
                    Cliquez pour voir les cartons
                </Typography>
            </Box>

            {/* Liste horizontale des avatars */}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    overflowX: 'auto',
                    py: 0.5,
                    px: 0.5,
                    '&::-webkit-scrollbar': { height: '4px' },
                    '&::-webkit-scrollbar-track': { background: 'transparent' },
                    '&::-webkit-scrollbar-thumb': { background: 'rgba(56, 189, 248, 0.2)', borderRadius: '4px' },
                    '&::-webkit-scrollbar-thumb:hover': { background: 'rgba(56, 189, 248, 0.5)' }
                }}
            >
                {joueurs.length === 0 ? (
                    <Typography variant="body2" sx={{ color: '#64748b', fontStyle: 'italic', py: 1, fontSize: '0.8rem' }}>
                        En attente d'achats de cartons...
                    </Typography>
                ) : (
                    joueurs.map((joueur) => {
                        const nbCartons = Array.isArray(joueur.cartons) ? joueur.cartons.length : 0;
                        const pseudo = joueur.pseudo || 'Anonyme';
                        const estMasque = joueur.partagerCartons === false;

                        return (
                            <Tooltip
                                key={joueur._id}
                                title={estMasque ? `${pseudo} (Cartons masqués)` : `${pseudo} (${nbCartons} carton${nbCartons > 1 ? 's' : ''})`}
                                arrow
                                placement="top"
                            >
                                <Box
                                    onClick={() => handleClicJoueur(joueur)}
                                    sx={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        cursor: estMasque ? 'default' : 'pointer',
                                        opacity: estMasque ? 0.7 : 1,
                                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                        '&:hover': { transform: estMasque ? 'none' : 'translateY(-2px)' },
                                        '&:active': { transform: estMasque ? 'none' : 'scale(0.96)' }
                                    }}
                                >
                                    <Badge
                                        badgeContent={estMasque ? '🔒' : nbCartons}
                                        color="primary"
                                        overlap="circular"
                                        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
                                        sx={{
                                            '& .MuiBadge-badge': {
                                                backgroundColor: estMasque ? '#334155' : '#0284c7',
                                                color: '#ffffff',
                                                fontWeight: 800,
                                                fontSize: '0.65rem',
                                                height: 18,
                                                minWidth: 18,
                                                boxShadow: '0 0 8px rgba(2, 132, 199, 0.8)',
                                                border: '2px solid #0f172a'
                                            }
                                        }}
                                    >
                                        <Avatar
                                            src={joueur.avatar || undefined}
                                            alt={pseudo}
                                            sx={{
                                                width: 44,
                                                height: 44,
                                                border: '1.5px solid rgba(56, 189, 248, 0.5)',
                                                bgcolor: 'rgba(30, 41, 59, 0.8)',
                                                color: '#38bdf8',
                                                fontWeight: 700,
                                                fontSize: '0.9rem',
                                                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)'
                                            }}
                                        >
                                            {pseudo.charAt(0).toUpperCase()}
                                        </Avatar>
                                    </Badge>

                                    <Typography
                                        variant="caption"
                                        noWrap
                                        sx={{
                                            mt: 0.6,
                                            color: '#cbd5e1',
                                            fontWeight: 600,
                                            maxWidth: 58,
                                            textAlign: 'center',
                                            fontSize: '0.7rem'
                                        }}
                                    >
                                        {pseudo}
                                    </Typography>
                                </Box>
                            </Tooltip>
                        );
                    })
                )}
            </Box>

            {/* Modal ultra-fin et moderne */}
            <Dialog
                open={Boolean(joueurSelectionne)}
                onClose={() => setJoueurSelectionne(null)}
                maxWidth="md"
                fullWidth
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: '20px',
                            background: 'rgba(11, 17, 32, 0.95)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            color: '#f8fafc',
                            boxShadow: '0 24px 48px rgba(0,0,0,0.6)',
                            overflow: 'hidden'
                        },
                    },
                }}
            >
                <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 3, py: 2, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar
                            src={joueurSelectionne?.avatar || undefined}
                            sx={{ width: 36, height: 36, border: '1.5px solid #38bdf8', bgcolor: '#0f172a', fontSize: '0.85rem' }}
                        >
                            {(joueurSelectionne?.pseudo || 'J').charAt(0).toUpperCase()}
                        </Avatar>
                        <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 800, lineHeight: 1.2, fontSize: '0.95rem' }}>
                                {joueurSelectionne?.pseudo || 'Joueur'}
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#64748b', fontSize: '0.7rem' }}>
                                {joueurSelectionne?.partagerCartons === false
                                    ? 'Cartons masqués'
                                    : `${joueurSelectionne?.cartons?.length || 0} carton(s) enregistré(s)`
                                }
                            </Typography>
                        </Box>
                    </Box>
                    <IconButton
                        onClick={() => setJoueurSelectionne(null)}
                        size="small"
                        sx={{ color: '#94a3b8', bgcolor: 'rgba(255,255,255,0.04)', '&:hover': { color: '#f8fafc', bgcolor: 'rgba(255,255,255,0.08)' } }}
                    >
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </DialogTitle>

                <DialogContent sx={{ p: { xs: 2, sm: 3 }, '&::-webkit-scrollbar': { width: '6px' }, '&::-webkit-scrollbar-thumb': { background: 'rgba(255,255,255,0.1)', borderRadius: '4px' } }}>
                    {joueurSelectionne?.partagerCartons === false ? (
                        <Box sx={{ textAlign: 'center', py: 6 }}>
                            <LockOutlinedIcon sx={{ fontSize: 40, color: '#f59e0b', mb: 1 }} />
                            <Typography variant="body2" sx={{ color: '#cbd5e1', fontWeight: 600 }}>
                                Ce joueur a choisi de masquer ses cartons.
                            </Typography>
                            <Typography variant="caption" sx={{ color: '#64748b', display: 'block', mt: 0.5 }}>
                                Leurs grilles sont privées pour cette manche.
                            </Typography>
                        </Box>
                    ) : !joueurSelectionne?.cartons || joueurSelectionne.cartons.length === 0 ? (
                        <Box sx={{ textAlign: 'center', py: 6 }}>
                            <ConfirmationNumberIcon sx={{ fontSize: 40, color: '#475569', mb: 1 }} />
                            <Typography variant="body2" sx={{ color: '#94a3b8' }}>Ce joueur ne possède aucun carton pour le moment.</Typography>
                        </Box>
                    ) : (
                        <Box
                            sx={{
                                display: 'grid',
                                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
                                gap: 2,
                                justifyItems: 'center'
                            }}
                        >
                            {joueurSelectionne.cartons.map((item: any, index: number) => {
                                const cartonData = item.cartonId && typeof item.cartonId === 'object'
                                    ? item.cartonId
                                    : item;

                                return (
                                    <Box key={item._id || index} sx={{ width: '100%', transition: 'transform 0.2s ease', '&:hover': { transform: 'translateY(-2px)' } }}>
                                        <Carton
                                            carton={cartonData}
                                            titre={`N° ${cartonData.numeroGlobal || (index + 1)}`}
                                            isSelected={false}
                                            estLimiteAtteinte={false}
                                            onClick={undefined}
                                            colorTheme="purple"
                                        // ['purple', 'blue', 'green', 'red']
                                        />

                                    </Box>
                                );
                            })}
                        </Box>
                    )}
                </DialogContent>
            </Dialog>
        </Paper>
    );
}