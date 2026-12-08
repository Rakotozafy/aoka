
import {
  AUTH_LOGIN_REQUEST,
  AUTH_LOGIN_SUCCESS,
  AUTH_LOGIN_FAIL,
  AUTH_REGISTER_REQUEST,
  AUTH_REGISTER_SUCCESS,
  AUTH_REGISTER_FAIL,
  AUTH_PROFILE_REQUEST,
  AUTH_PROFILE_SUCCESS,
  AUTH_PROFILE_FAIL,
  AUTH_LOGOUT,
  AUTH_BALANCE_UPDATE,
} from "../Constants/authConstants.js";

const initialState = {
  user: null,
  token:
    typeof window !== "undefined"
      ? localStorage.getItem("loto90_token")
      : null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

export default function authReducer(state = initialState, action) {
  switch (action.type) {
    case AUTH_LOGIN_REQUEST:
    case AUTH_REGISTER_REQUEST:
    case AUTH_PROFILE_REQUEST:
      return { ...state, loading: true, error: null };

    case AUTH_LOGIN_SUCCESS:
    case AUTH_REGISTER_SUCCESS:
      return {
        ...state,
        loading: false,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        error: null,
      };

    case AUTH_PROFILE_SUCCESS:
      return {
        ...state,
        loading: false,
        user: action.payload,
        isAuthenticated: true,
        error: null,
      };

    case AUTH_LOGIN_FAIL:
    case AUTH_REGISTER_FAIL:
    case AUTH_PROFILE_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };
    case AUTH_BALANCE_UPDATE:
      return {
        ...state,
        user: state.user
          ? { ...state.user, solde: action.payload }
          : state.user,
      };

    case AUTH_LOGOUT:
      return {
        ...initialState,
        token: null,
        user: null,
        isAuthenticated: false,
      };

    default:
      return state;
  }
}
