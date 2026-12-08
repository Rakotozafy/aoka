
import {
  SALLES_REQUEST,
  SALLES_SUCCESS,
  SALLES_FAIL,
  SALLE_DETAIL_REQUEST,
  SALLE_DETAIL_SUCCESS,
  SALLE_DETAIL_FAIL,
  SALLE_LIVE_UPDATE,
} from "../Constants/salleConstants.js";

const initialState = {
  items: [],
  current: null,
  loading: false,
  error: null,
  live: {},
};

export default function salleReducer(state = initialState, action) {
  switch (action.type) {
    case SALLES_REQUEST:
    case SALLE_DETAIL_REQUEST:
      return { ...state, loading: true, error: null };

    case SALLES_SUCCESS:
      return {
        ...state,
        loading: false,
        items: Array.isArray(action.payload)
          ? action.payload
          : action.payload?.salles || [],
        error: null,
      };

    case SALLE_DETAIL_SUCCESS:
      return { ...state, loading: false, current: action.payload };

    case SALLE_LIVE_UPDATE:
      return {
        ...state,
        live: {
          ...state.live,
          [action.payload.salleId]: action.payload.data,
        },
      };

    case SALLES_FAIL:
    case SALLE_DETAIL_FAIL:
      return { ...state, loading: false, error: action.payload };

    default:
      return state;
  }
}
