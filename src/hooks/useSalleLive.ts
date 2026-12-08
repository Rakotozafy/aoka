import { useEffect, useRef, useState, useCallback } from "react";
import { io, type Socket } from "socket.io-client";

const hostname = typeof window !== "undefined" ? window.location.hostname : "localhost";
const SOCKET_URL =
    import.meta.env.VITE_SOCKET_URL || `http://${hostname}:4000`;

export interface LiveManche {
    _id?: string;
    numero?: number;
    statut?: string;
    numerosTires: number[];
    joueurs?: unknown[];
    gagnants?: any[];
}

export interface LiveResult {
    numerosTires?: number[];
    gagnants?: any[];
    gains?: Record<string, number>;
    prixTotal?: number;
    [key: string]: any;
} 

export interface SalleLiveState {
    connected: boolean;
    joined: boolean;
    error: string;
    statutSalle: string;
    manche: LiveManche | null;
    numerosTires: number[];
    dernierNumero: number | null;
    countdownEndsAt: string | number | null;
    resultEndsAt: string | number | null;
    rebuyEndsAt: string | number | null;
    countdownTimeLeft: number; 
    rebuyTimeLeft: number;
    resultTimeLeft: number;
    joueurs: any[];
    nombreJoueurs: number;
    maxCartonsParJoueur: number;
    resultat: LiveResult | null;
    cagnotte: number;
    repartitionGains: {
        QUINE: number;
        DOUBLE_QUINE: number;
        CARTON_PLEIN: number;
    };
    nouveauxGagnants: any[];
}

const initialState: SalleLiveState = {
    connected: false,
    joined: false,
    error: "",
    statutSalle: "WAITING",
    manche: null,
    numerosTires: [],
    dernierNumero: null,
    countdownEndsAt: null,
    resultEndsAt: null,
    rebuyEndsAt: null,
    countdownTimeLeft: 0,
    rebuyTimeLeft: 0,
    resultTimeLeft: 0,
    joueurs: [],
    nombreJoueurs: 0,
    maxCartonsParJoueur: 5,
    resultat: null,
    cagnotte: 0,
    repartitionGains: { QUINE: 0, DOUBLE_QUINE: 0, CARTON_PLEIN: 0 },
    nouveauxGagnants: [],
};

export function useSalleLive(
    salleId?: string,
    token?: string | null,
    externalSocketRef?: React.RefObject<Socket | null> | React.MutableRefObject<Socket | null>
) {
    const [live, setLive] = useState<SalleLiveState>(initialState);
    
    // Référence interne de secours si aucune ref externe n'est fournie
    const internalSocketRef = useRef<Socket | null>(null);
    
    // On pointe vers la ref externe si elle existe, sinon vers la ref interne
    const socketRef = externalSocketRef || internalSocketRef;

    useEffect(() => {
        if (!salleId) return;

        const jwt =
            token ||
            (typeof window !== "undefined" ? localStorage.getItem("loto90_token") : "") ||
            "";

        if (!jwt) {
            setLive((previous) => ({
                ...previous,
                error: "Connectez-vous pour suivre le tirage en direct.",
            }));
            return;
        }

        let actif = true;

        const socket: Socket = io(SOCKET_URL, {
            auth: { token: jwt },
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1000,
        });

        // Assignation sécurisée du socket à la ref partagée
        if (socketRef) {
            (socketRef as React.MutableRefObject<Socket | null>).current = socket;
        }

        const mettreAJour = (update: Partial<SalleLiveState>) => {
            if (actif) {
                setLive((previous) => ({
                    ...previous,
                    ...update,
                }));
            }
        };

        const rejoindreSalle = () => {
            socket.emit(
                "room:join",
                { salleId },
                (response: { ok?: boolean; message?: string }) => {
                    if (!actif) return;

                    if (!response?.ok) {
                        mettreAJour({
                            joined: false,
                            error: response?.message || "Impossible de rejoindre la salle.",
                        });
                        return;
                    }

                    mettreAJour({
                        joined: true,
                        error: "",
                    });
                }
            );
        };

        const onConnect = () => {
            mettreAJour({ connected: true, error: "" });
            rejoindreSalle();
        };

        const onConnectError = (error: Error) => {
            mettreAJour({
                connected: false,
                joined: false,
                error: error.message || "Connexion au serveur en direct impossible.",
            });
        };

        const onDisconnect = () => {
            mettreAJour({ connected: false, joined: false });
        };

        const onSync = (payload: any) => {
            if (String(payload?.salleId) !== String(salleId)) return;

            const manche = payload?.manche ?? null;
            const numeros = Array.isArray(manche?.numerosTires) ? manche.numerosTires : [];
            const cagnotteSync = Number(payload?.cagnotte ?? live.cagnotte);

            mettreAJour({
                statutSalle: payload?.statutSalle || "WAITING",
                manche,
                numerosTires: numeros,
                dernierNumero: numeros.length ? Number(numeros[numeros.length - 1]) : null,
                countdownEndsAt: payload?.countdownEndsAt ?? null,
                resultEndsAt: payload?.resultEndsAt ?? null,
                rebuyEndsAt: payload?.rebuyEndsAt ?? null,
                cagnotte: cagnotteSync,
                maxCartonsParJoueur: Number(payload?.maxCartonsParJoueur ?? 5),
                repartitionGains: payload?.repartitionGains || {
                    QUINE: Math.floor(cagnotteSync * 0.20),
                    DOUBLE_QUINE: Math.floor(cagnotteSync * 0.30),
                    CARTON_PLEIN: Math.floor(cagnotteSync * 0.50),
                },
                resultat: manche?.statut === "RESULT" ? { numerosTires: numeros, gagnants: manche?.gagnants || [] } : null,
            });
        };

        const onPlayers = (payload: any) => {
            if (String(payload?.salleId) !== String(salleId)) return;
            const cagnotteRecue = Number(payload?.cagnotte ?? 0);

            mettreAJour({
                joueurs: Array.isArray(payload?.joueurs) ? payload.joueurs : [],
                nombreJoueurs: Number(payload?.nombreJoueurs ?? 0),
                cagnotte: cagnotteRecue,
                maxCartonsParJoueur: Number(payload?.maxCartonsParJoueur ?? 5),
                repartitionGains: payload?.repartitionGains || {
                    QUINE: Math.floor(cagnotteRecue * 0.20),
                    DOUBLE_QUINE: Math.floor(cagnotteRecue * 0.30),
                    CARTON_PLEIN: Math.floor(cagnotteRecue * 0.50),
                },
            });
        };

        const onCountdown = (payload: any) => {
            if (payload?.salleId && String(payload.salleId) !== String(salleId)) return;
            mettreAJour({
                statutSalle: "COUNTDOWN",
                countdownEndsAt: payload?.countdownEndsAt ?? payload?.endsAt ?? null,
                rebuyEndsAt: null,
            });
        };

        const onStarted = (payload: any) => {
            if (payload?.salleId && String(payload.salleId) !== String(salleId)) return;
            const numeros = Array.isArray(payload?.numerosTires) ? payload.numerosTires : [];

            mettreAJour({
                statutSalle: "PLAYING",
                countdownEndsAt: null,
                rebuyEndsAt: null,
                manche: payload?.manche ? { ...payload.manche, numerosTires: numeros } : {
                    ...(live.manche || {}),
                    _id: payload?.mancheId,
                    numero: payload?.numero,
                    statut: "PLAYING",
                    numerosTires: numeros,
                },
                numerosTires: numeros,
                dernierNumero: numeros.length ? Number(numeros[numeros.length - 1]) : null,
                resultat: null,
                nouveauxGagnants: [],
            });
        };

        const onDrawNumber = (payload: any) => {
            if (payload?.salleId && String(payload.salleId) !== String(salleId)) return;
            const numeros = Array.isArray(payload?.numerosTires) ? payload.numerosTires : [];
            const numero = Number(payload?.numero);

            mettreAJour({
                statutSalle: "PLAYING",
                numerosTires: numeros,
                dernierNumero: Number.isFinite(numero) ? numero : null,
                nouveauxGagnants: Array.isArray(payload?.nouveauxGagnants) ? payload.nouveauxGagnants : [],
                manche: {
                    ...(live.manche || {}),
                    _id: payload?.mancheId || live.manche?._id,
                    statut: "PLAYING",
                    numerosTires: numeros,
                },
            });
        };

        const onRoundWinner = (payload: any) => {
            if (payload?.salleId && String(payload.salleId) !== String(salleId)) return;
            setLive((prev) => ({
                ...prev,
                nouveauxGagnants: [...prev.nouveauxGagnants, payload],
            }));
        };

        const onResult = (payload: any) => {
            if (payload?.salleId && String(payload.salleId) !== String(salleId)) return;
            const numeros = Array.isArray(payload?.numerosTires) ? payload.numerosTires : [];

            mettreAJour({
                statutSalle: "RESULT",
                numerosTires: numeros,
                dernierNumero: numeros.length ? Number(numeros[numeros.length - 1]) : null,
                resultat: payload,
                manche: {
                    ...(live.manche || {}),
                    statut: "RESULT",
                    numerosTires: numeros,
                    gagnants: payload?.gagnants || [],
                },
                resultEndsAt: payload?.resultEndsAt ?? null,
            });
        };

        const onRebuy = (payload: any) => {
            if (payload?.salleId && String(payload.salleId) !== String(salleId)) return;
            mettreAJour({
                statutSalle: "REBUY",
                rebuyEndsAt: payload?.rebuyEndsAt ?? payload?.endsAt ?? null,
                resultat: null,
                nouveauxGagnants: [],
                joueurs: [],
            });
        };

        const onWaiting = (payload: any) => {
            if (payload?.salleId && String(payload.salleId) !== String(salleId)) return;
            mettreAJour({
                statutSalle: payload?.statutSalle || "WAITING",
                countdownEndsAt: null,
                rebuyEndsAt: null,
                resultEndsAt: null,
                resultat: null,
                nouveauxGagnants: [],
                joueurs: [],
                nombreJoueurs: 0,
            });
        };

        socket.on("connect", onConnect);
        socket.on("connect_error", onConnectError);
        socket.on("disconnect", onDisconnect);
        socket.on("round:sync", onSync);
        socket.on("room:players", onPlayers);
        socket.on("round:countdown", onCountdown);
        socket.on("round:started", onStarted);
        socket.on("draw:number", onDrawNumber);
        socket.on("round:winner", onRoundWinner);
        socket.on("round:result", onResult);
        socket.on("round:rebuy", onRebuy);
        socket.on("room:waiting", onWaiting);

        if (socket.connected) onConnect();

        return () => {
            actif = false;
            if (socketRef) {
                (socketRef as React.MutableRefObject<Socket | null>).current = null;
            }
            socket.emit("room:leave", { salleId });
            socket.disconnect();
        };
    }, [salleId, token, socketRef]);

    useEffect(() => {
        const interval = setInterval(() => {
            const now = Date.now();

            setLive((prev) => {
                let updates: Partial<SalleLiveState> = {};

                updates.rebuyTimeLeft = prev.rebuyEndsAt ? Math.max(0, Math.floor((new Date(prev.rebuyEndsAt).getTime() - now) / 1000)) : 0;
                updates.countdownTimeLeft = prev.countdownEndsAt ? Math.max(0, Math.floor((new Date(prev.countdownEndsAt).getTime() - now) / 1000)) : 0;
                updates.resultTimeLeft = prev.resultEndsAt ? Math.max(0, Math.floor((new Date(prev.resultEndsAt).getTime() - now) / 1000)) : 0;

                return { ...prev, ...updates };
            });
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const togglePartagerCartons = useCallback((partagerCartons: boolean, callback?: (res: any) => void) => {
        const currentSocket = socketRef?.current;
        if (!currentSocket || !salleId || !live.manche?._id) return;

        currentSocket.emit(
            "player:toggle-share",
            {
                salleId,
                mancheId: live.manche._id,
                partagerCartons,
            },
            (response: any) => {
                if (callback) callback(response);
            }
        );
    }, [salleId, live.manche?._id, socketRef]);

    return {
        ...live,
        togglePartagerCartons,
    };
}