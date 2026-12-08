
import { authApi } from "../Api/index.js";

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

/* =========================================================
   CONNEXION
========================================================= */

export const connexion =
  ({ pseudo, motDePasse }) =>
    async (dispatch) => {
      dispatch({ type: AUTH_LOGIN_REQUEST });

      try {


        const data = await authApi.login({
          pseudo: pseudo,
          motDePasse,
        });
        const utilisateur = data.utilisateur || data.user;

        if (!data.token || !utilisateur) {
          throw new Error("Réponse de connexion invalide.");
        }

        localStorage.setItem("loto90_token", data.token);

        dispatch({
          type: AUTH_LOGIN_SUCCESS,
          payload: {
            token: data.token,
            user: utilisateur,
            utilisateur,
          },
        });

        return data;
      } catch (error) {
        dispatch({
          type: AUTH_LOGIN_FAIL,
          payload: error.message || "Connexion impossible.",
        });

        throw error;
      }
    };

/* =========================================================
   INSCRIPTION
========================================================= */

export const inscription = (pseudo, motDePasse, email = "") =>
  async (dispatch) => {
    dispatch({ type: AUTH_REGISTER_REQUEST });

    try {
      if (typeof pseudo !== "string" || !pseudo.trim()) {
        throw new Error("Veuillez saisir un pseudo.");
      }

      if (typeof motDePasse !== "string" || motDePasse.length < 8) {
        throw new Error("Le mot de passe doit contenir au moins 8 caractères.");
      }

      const data = await authApi.register({
        pseudo: pseudo.trim(),
        motDePasse,
        email: email.trim() || undefined,
      });

      const utilisateur = data.utilisateur || data.user;

      if (!data.token || !utilisateur) {
        throw new Error("Réponse d'inscription invalide.");
      }

      localStorage.setItem("loto90_token", data.token);

      dispatch({
        type: AUTH_REGISTER_SUCCESS,
        payload: {
          token: data.token,
          user: utilisateur,
          utilisateur,
        },
      });

      return data;
    } catch (error) {
      dispatch({
        type: AUTH_REGISTER_FAIL,
        payload: error.message || "Inscription impossible.",
      });

      throw error;
    }
  };
/* =========================================================
   CHARGER LE PROFIL CONNECTÉ
========================================================= */

export const chargerProfil = () => async (dispatch) => {
  dispatch({ type: AUTH_PROFILE_REQUEST });

  try {
    const data = await authApi.profile();
    const user = data.utilisateur || data.user || data;

    dispatch({
      type: AUTH_PROFILE_SUCCESS,
      payload: user,
    });

    return user;
  } catch (error) {
    dispatch({
      type: AUTH_PROFILE_FAIL,
      payload: error.message || "Impossible de charger le profil.",
    });

    if (error.status === 401 || error.status === 403) {
      localStorage.removeItem("loto90_token");
      dispatch({ type: AUTH_LOGOUT });
    }

    throw error;
  }
};

/* =========================================================
   DÉCONNEXION
========================================================= */

export const deconnexion = () => (dispatch) => {
  localStorage.removeItem("loto90_token");
  dispatch({ type: AUTH_LOGOUT });
};

/* =========================================================
   MISE À JOUR DU SOLDE APRÈS UN ACHAT OU UN GAIN
========================================================= */

export const mettreAJourSolde = (solde) => (dispatch) => {
  dispatch({
    type: AUTH_BALANCE_UPDATE,
    payload: solde,
  });
};
