
import {
    SOCKET_CONNECTED,
    SOCKET_DISCONNECTED,
    SOCKET_ERROR,
    SOCKET_PLAYERS_UPDATE,
    SOCKET_WAITING_UPDATE,
} from "../Constants/socketConstants.js";

/* =========================================================
   ÉTAT DE CONNEXION
========================================================= */

export const socketConnecte = () => ({
    type: SOCKET_CONNECTED,
});

export const socketDeconnecte = () => ({
    type: SOCKET_DISCONNECTED,
});

export const socketErreur = (message) => ({
    type: SOCKET_ERROR,
    payload:
        typeof message === "string"
            ? message
            : message?.message || "Erreur de connexion en direct.",
});

/* =========================================================
   JOUEURS DE LA SALLE
========================================================= */

export const mettreAJourJoueurs = (joueurs) => ({
    type: SOCKET_PLAYERS_UPDATE,
    payload: Array.isArray(joueurs) ? joueurs : [],
});

/* =========================================================
   ÉTAT D'ATTENTE DE LA SALLE
========================================================= */

export const mettreAJourAttente = (payload) => ({
    type: SOCKET_WAITING_UPDATE,
    payload,
});
