
import {
    MANCHE_REQUEST,
    MANCHE_SUCCESS,
    MANCHE_FAIL,
    MANCHE_COUNTDOWN,
    MANCHE_STARTED,
    MANCHE_NUMBER_DRAWN,
    MANCHE_RESULT,
    MANCHE_REBUY,
} from "../Constants/mancheConstants.js";

const initialState = {
    current: null,
    salle: null,
    cartons: [],
    numerosTires: [],
    countdownEndsAt: null,
    rebuyEndsAt: null,
    result: null,
    loading: false,
    error: null,
};

export default function mancheReducer(state = initialState, action) {
    switch (action.type) {
        case MANCHE_REQUEST:
            return { ...state, loading: true, error: null };

        case MANCHE_SUCCESS:
            return {
                ...state,
                loading: false,
                salle: action.payload?.salle || state.salle,
                current: action.payload?.manche || null,
                cartons: action.payload?.cartons || [],
                numerosTires: action.payload?.manche?.numerosTires || [],
                error: null,
            };

        case MANCHE_COUNTDOWN:
            return {
                ...state,
                countdownEndsAt: action.payload?.countdownEndsAt || null,
            };

        case MANCHE_STARTED:
            return {
                ...state,
                countdownEndsAt: null,
                current: action.payload || state.current,
            };

        case MANCHE_NUMBER_DRAWN: {
            const numero = action.payload?.numero ?? action.payload;
            if (state.numerosTires.includes(numero)) return state;

            return {
                ...state,
                numerosTires: [...state.numerosTires, numero],
            };
        }

        case MANCHE_RESULT:
            return {
                ...state,
                result: action.payload,
                current: action.payload?.manche || state.current,
            };

        case MANCHE_REBUY:
            return {
                ...state,
                rebuyEndsAt: action.payload?.rebuyEndsAt || null,
            };

        case MANCHE_FAIL:
            return { ...state, loading: false, error: action.payload };

        default:
            return state;
    }
}
