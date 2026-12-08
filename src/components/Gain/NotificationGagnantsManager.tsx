import React, { useState, useImperativeHandle, forwardRef, useEffect } from 'react';
import { Snackbar, Alert, AlertTitle, Slide } from '@mui/material';
import { playSound } from '../../utils/soundHelper';

interface NotificationGagnant {
    id: string;
    pseudo: string;
    type: 'QUINE' | 'DOUBLE_QUINE' | 'CARTON_PLEIN';
    montant?: number;
}

// ⚠️ EXPORT OBLIGATOIRE DE L'INTERFACE
export interface NotificationGagnantsRef {
    signalerGagnant: (gagnant: NotificationGagnant) => void;
}

export const NotificationGagnantsManager = forwardRef<NotificationGagnantsRef, {}>(
    (_props, ref) => {
        const [queue, setQueue] = useState<NotificationGagnant[]>([]);
        const [notificationCourante, setNotificationCourante] = useState<NotificationGagnant | null>(null);
        const [open, setOpen] = useState(false);

        useImperativeHandle(ref, () => ({
            signalerGagnant(gagnant: NotificationGagnant) {
                setQueue((prev) => [...prev, gagnant]);
            }
        }));

        useEffect(() => {
            if (!open && queue.length > 0) {
                const prochain = queue[0];
                setQueue((prev) => prev.slice(1));
                setNotificationCourante(prochain);
                playSound(prochain.type);
                setOpen(true);
            }
        }, [queue, open]);

        const handleClose = (
            event: React.SyntheticEvent | Event | null,
            reason?: string
        ) => {
            if (reason === 'clickaway') return;
            setOpen(false);
            setTimeout(() => {
                setNotificationCourante(null);
            }, 300);
        };

        const getTitresEtCouleurs = (type: string) => {
            switch (type) {
                case 'QUINE':
                    return { titre: '🎉 QUINE !', severity: 'info' as const };
                case 'DOUBLE_QUINE':
                    return { titre: '🔥 DOUBLE QUINE !', severity: 'warning' as const };
                case 'CARTON_PLEIN':
                    return { titre: '🏆 CARTON PLEIN !', severity: 'success' as const };
                default:
                    return { titre: 'Gagnant !', severity: 'success' as const };
            }
        };

        if (!notificationCourante) return null;

        const config = getTitresEtCouleurs(notificationCourante.type);

        return (
            <Snackbar
                open={open}
                autoHideDuration={4000}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            // TransitionComponent={Slide}
            >
                <Alert onClose={handleClose} severity={config.severity} variant="filled" sx={{ width: '100%', fontWeight: 'bold', boxShadow: 6 }}>
                    <AlertTitle sx={{ fontWeight: 'extrabold', fontSize: '1.1rem' }}>{config.titre}</AlertTitle>
                    Le joueur <span style={{ textDecoration: 'underline' }}>{notificationCourante.pseudo}</span> vient de remporter cette étape !
                    {notificationCourante.montant ? ` (${notificationCourante.montant.toLocaleString()} Ar)` : ''}
                </Alert>
            </Snackbar>
        );
    }
);

NotificationGagnantsManager.displayName = 'NotificationGagnantsManager';