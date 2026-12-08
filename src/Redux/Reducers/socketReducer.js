
import {
    SOCKET_CONNECTED,
    SOCKET_DISCONNECTED,
    SOCKET_ERROR,
    SOCKET_PLAYERS_UPDATE,
    SOCKET_WAITING_UPDATE,
} from "../Constants/socketConstants.js";

const initialState = {
    connected: false,
    error: null,
    players: [],
    waiting: null,
};

export default function socketReducer(state = initialState, action) {
    switch (action.type) {
        case SOCKET_CONNECTED:
            return { ...state, connected: true, error: null };

        case SOCKET_DISCONNECTED:
            return { ...state, connected: false };

        case SOCKET_ERROR:
            return { ...state, error: action.payload };

        case SOCKET_PLAYERS_UPDATE:
            return { ...state, players: action.payload || [] };

        case SOCKET_WAITING_UPDATE:
            return { ...state, waiting: action.payload };

        default:
            return state;
    }
}
