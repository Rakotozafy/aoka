import {
    CARTONS_CATALOGUE_REQUEST,
    CARTONS_CATALOGUE_SUCCESS,
    CARTONS_CATALOGUE_FAIL,

    CARTONS_ACHAT_REQUEST,
    CARTONS_ACHAT_SUCCESS,
    CARTONS_ACHAT_FAIL,

    MES_CARTONS_REQUEST,
    MES_CARTONS_SUCCESS,
    MES_CARTONS_FAIL,

    CARTONS_GAGNANTS_REQUEST,
    CARTONS_GAGNANTS_SUCCESS,
    CARTONS_GAGNANTS_FAIL,
    CARTONS_GAGNANTS_RESET,
} from "../Constants/cartonConstants.js";

const initialState = {
    catalogue: [],
    mesCartons: [],
    achat: null,

    // Résultats des cartons gagnants
    cartonsGagnants: null,

    loading: false,
    error: null,
};

export default function cartonReducer(state = initialState, action) {
    switch (action.type) {
        // =========================
        // REQUEST
        // =========================
        case CARTONS_CATALOGUE_REQUEST:
        case CARTONS_ACHAT_REQUEST:
        case MES_CARTONS_REQUEST:
        case CARTONS_GAGNANTS_REQUEST:
            return {
                ...state,
                loading: true,
                error: null,
            };

        // =========================
        // CATALOGUE
        // =========================
        case CARTONS_CATALOGUE_SUCCESS:
            return {
                ...state,
                loading: false,
                catalogue: Array.isArray(action.payload)
                    ? action.payload
                    : action.payload?.cartons || [],
            };

        // =========================
        // MES CARTONS
        // =========================
        case MES_CARTONS_SUCCESS:
            return {
                ...state,
                loading: false,
                mesCartons: Array.isArray(action.payload)
                    ? action.payload
                    : action.payload?.cartons || [],
            };

        // =========================
        // ACHAT
        // =========================
        case CARTONS_ACHAT_SUCCESS:
            return {
                ...state,
                loading: false,
                achat: action.payload,
                error: null,
            };

        // =========================
        // CARTONS GAGNANTS
        // =========================
        case CARTONS_GAGNANTS_SUCCESS:
            return {
                ...state,
                loading: false,
                cartonsGagnants: action.payload,
                error: null,
            };

        case CARTONS_GAGNANTS_RESET:
            return {
                ...state,
                cartonsGagnants: null,
                error: null,
            };

        // =========================
        // ERREURS
        // =========================
        case CARTONS_CATALOGUE_FAIL:
        case CARTONS_ACHAT_FAIL:
        case MES_CARTONS_FAIL:
        case CARTONS_GAGNANTS_FAIL:
            return {
                ...state,
                loading: false,
                error: action.payload,
            };

        default:
            return state;
    }
}