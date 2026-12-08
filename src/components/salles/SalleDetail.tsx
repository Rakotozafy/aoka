import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Container, Box, Typography, Button, CircularProgress, Alert } from '@mui/material';

import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { useSalleLive } from '../../hooks/useSalleLive';
import { chargerCatalogueCartons, acheterCartons, chargerMesCartons } from '../../Redux/Actions/cartonAction';
import type { AppDispatch, RootState } from '../../Redux/store';
import { type Socket } from 'socket.io-client';

import TirageLive from './TirageLive';
import AchatCartons from './AchatCarton';
import CountdownSalle from './CountdownSalle';
import ListeJoueursHorizontale from './ListeJoueursHorizontale';
import Notification from "./Notification";
import SalleChatWidget from './Chat/SalleChatWidget';

export default function SalleDetail() {
    const { id: salleId } = useParams<{ id: string }>();
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();

    // 1. Déclaration de la référence partagée du socket
    const socketRef = useRef<Socket | null>(null);

    const authState = useSelector((state: RootState) => (state as any).auth || {});
    const currentUser = authState?.utilisateur || authState?.user;
    const token = authState.token;

    // 2. On passe socketRef en 3ème argument pour que le hook y injecte la connexion active
    const liveState = useSalleLive(salleId, token, socketRef);

    const [catalogue, setCatalogue] = useState<any[]>([]);
    const [cartonsSelectionnes, setCartonsSelectionnes] = useState<string[]>([]);
    const [cartonsUtilisateur, setCartonsUtilisateur] = useState<any[]>([]);
    const [cartonManche, setCartonManche] = useState<any[]>([]);

    const [loadingCatalogue, setLoadingCatalogue] = useState<boolean>(false);
    const [achatMessage, setAchatMessage] = useState<string>('');
    const [erreurAchat, setErreurAchat] = useState<string>('');

    const statut = liveState.statutSalle || "WAITING";
    const nombreCartonsPossedes = cartonsUtilisateur.length;

    // 1. Charger le catalogue des cartons en mode WAITING ou REBUY
    useEffect(() => {
        if (salleId && (liveState.statutSalle === 'WAITING' || liveState.statutSalle === 'REBUY')) {
            setLoadingCatalogue(true);
            dispatch(chargerCatalogueCartons(salleId) as any)
                .then((response: any) => {
                    const donnees = response?.payload || response;
                    const listeCartons = Array.isArray(donnees)
                        ? donnees
                        : (donnees?.cartons || donnees?.data || donnees?.docs || []);

                    setCatalogue(Array.isArray(listeCartons) ? listeCartons : []);
                })
                .catch(() => { setCatalogue([]); })
                .finally(() => setLoadingCatalogue(false));
        }
    }, [salleId, liveState.statutSalle, dispatch]);

    // 2. Charger les cartons de l'utilisateur
    useEffect(() => {
        const mancheIdActuelle = liveState.manche?._id;

        if (salleId) {
            dispatch(chargerMesCartons({ salleId, mancheId: mancheIdActuelle }) as any)
                .then((data: any) => {
                    const tousLesCartons = Array.isArray(data) ? data : (data?.cartons || data?.mesCartons || data?.data || []);

                    const cartonsDeLaManche = mancheIdActuelle
                        ? tousLesCartons.filter((c: any) => {
                            const mId = c.mancheId?._id || c.mancheId || c.manche?._id || c.manche;
                            return String(mId) === String(mancheIdActuelle);
                        })
                        : tousLesCartons;

                    const cartonsNormalises = cartonsDeLaManche.map((item: any) => {
                        if (item.cartonId && typeof item.cartonId === 'object') {
                            return {
                                ...item.cartonId,
                                _id: item._id || item.cartonId._id,
                                utilisateur: item.utilisateur || item.cartonId.utilisateur,
                            };
                        }

                        if (item.carton && typeof item.carton === 'object') {
                            return {
                                ...item.carton,
                                _id: item._id || item.carton._id,
                                utilisateur: item.utilisateur || item.carton.utilisateur,
                            };
                        }

                        return item;
                    });

                    const cartonsDuJoueur = cartonsNormalises.filter((item: any) => {
                        const utilisateurId =
                            item.utilisateur?._id ||
                            item.utilisateur?.id ||
                            item.utilisateur;

                        return String(utilisateurId) === String(currentUser?.id);
                    });

                    setCartonsUtilisateur(cartonsDuJoueur);
                    setCartonManche(cartonsDeLaManche);
                })
                .catch(() => { });
        } else {
            setCartonsUtilisateur([]);
        }
    }, [salleId, liveState.statutSalle, liveState.manche?._id, currentUser, dispatch]);

    const handleToggleSelectCarton = (cartonId: string) => {
        if (cartonsSelectionnes.includes(cartonId)) {
            setCartonsSelectionnes(cartonsSelectionnes.filter(id => id !== cartonId));
        } else {
            const cartonsRestants = Math.max(
                0,
                liveState.maxCartonsParJoueur - nombreCartonsPossedes
            );

            if (cartonsSelectionnes.length >= cartonsRestants) {
                setErreurAchat(
                    `Vous ne pouvez sélectionner que ${cartonsRestants} carton(s) supplémentaire(s).`
                );
                return;
            }
            setCartonsSelectionnes([...cartonsSelectionnes, cartonId]);
            setErreurAchat('');
        }
    };

    const handleAcheter = () => {
        if (!salleId || cartonsSelectionnes.length === 0) return;

        const cartonsAchetesObjets = catalogue.filter((c: any) => {
            const cId = c._id || c.id || c.cartonId;
            return cartonsSelectionnes.includes(String(cId));
        });

        dispatch(acheterCartons(salleId, cartonsSelectionnes) as any)
            .then(() => {
                setAchatMessage("Cartons achetés avec succès !");
                setCartonsUtilisateur((prev) => [...prev, ...cartonsAchetesObjets]);
                setCartonsSelectionnes([]);
            })
            .catch((err: any) => {
                setErreurAchat(err.message || "Erreur lors de l'achat des cartons.");
            });
    };

    const handleClearSelection = () => {
        setCartonsSelectionnes([]);
    };

    if (!liveState.connected) {
        return (
            <Container maxWidth="md" sx={{ mt: 8, textAlign: 'center' }}>
                <CircularProgress />
                <Typography sx={{ mt: 2, color: '#f8fafc' }}>Connexion à la salle en cours...</Typography>
            </Container>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>


            {liveState.error && (
                <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>{liveState.error}</Alert>
            )}

            {/* LISTE DES JOUEURS */}
            <ListeJoueursHorizontale
                joueurs={liveState.joueurs || []}
                nombreJoueurs={liveState.nombreJoueurs || 0}
            />

            {/* PHASE WAITING / REBUY */}
            {(statut === 'WAITING' || statut === 'REBUY') && (
                <AchatCartons
                    titre={`Choisissez vos cartons (${liveState.maxCartonsParJoueur} max)`}
                    catalogue={catalogue}
                    maxCarton={liveState.maxCartonsParJoueur}
                    cartonsSelectionnes={cartonsSelectionnes}
                    nombreCartonsPossedes={nombreCartonsPossedes}
                    loadingCatalogue={loadingCatalogue}
                    achatMessage={achatMessage}
                    erreurAchat={erreurAchat}
                    rebuyTimeLeft={liveState.rebuyTimeLeft}
                    onClearSelection={handleClearSelection}
                    onToggleSelect={handleToggleSelectCarton}
                    onAcheter={handleAcheter}
                />
            )}

            {/* PHASE COUNTDOWN */}
            {statut === 'COUNTDOWN' && (
                <CountdownSalle
                    titre="Le tirage va commencer"
                    tempsRestant={liveState.countdownTimeLeft}
                    cagnotteMontant={liveState.cagnotte}
                />
            )}

            {/* PHASE PLAYING ET RESULT */}
            {(statut === 'PLAYING' || statut === 'RESULT') && (
                <TirageLive
                    derniersNumeros={liveState.numerosTires || []}
                    dernierNumeroTire={liveState.dernierNumero}
                    cartonsUtilisateur={cartonsUtilisateur}
                    resultat={liveState.resultat}
                    manche={cartonManche}
                    utilisateursMap={
                        new Map(
                            (liveState.joueurs || []).map((j: any) => [
                                String(j._id || j.id),
                                { pseudo: j.pseudo || j.nom, avatar: j.avatar }
                            ])
                        )
                    }
                    statut={statut}
                    togglePartagerCartons={liveState.togglePartagerCartons}
                    partagerCartonsActuel={
                        (liveState.joueurs || []).find(
                            (j: any) => String(j._id || j.id) === String(currentUser?.id)
                        )?.partagerCartons ?? true
                    }
                />
            )}

            <Notification
                gagnants={liveState.nouveauxGagnants}
                mancheId={liveState.manche?._id}
            />

            {/* WIDGET DE CHAT FLOTTANT AVEC LA RÉFÉRENCE SOCKET PARTAGÉE */}
            {salleId && <SalleChatWidget salleId={salleId} socketRef={socketRef} currentUserId={currentUser?.id} />}
        </Container>
    );
}