
import { mancheApi } from "../Api/index.js";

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

/* =========================================================
   CHARGER LA MANCHE ACTIVE D'UNE SALLE
========================================================= */

export const chargerMancheActive =
    (salleId) => async (dispatch) => {
        dispatch({ type: MANCHE_REQUEST });

        try {
            const data = await mancheApi.mancheActive(salleId);

            dispatch({
                type: MANCHE_SUCCESS,
                payload: data,
            });

            return data;
        } catch (error) {
            dispatch({
                type: MANCHE_FAIL,
                payload: error.message || "Impossible de charger la manche active.",
            });

            throw error;
        }
    };

/* =========================================================
   CHARGER UNE MANCHE PAR SON IDENTIFIANT
========================================================= */

export const chargerManche = (mancheId) => async (dispatch) => {
    dispatch({ type: MANCHE_REQUEST });

    try {
        const data = await mancheApi.detail(mancheId);

        dispatch({
            type: MANCHE_SUCCESS,
            payload: data,
        });

        return data;
    } catch (error) {
        dispatch({
            type: MANCHE_FAIL,
            payload: error.message || "Impossible de charger cette manche.",
        });

        throw error;
    }
};

/* =========================================================
   ACTIONS POUR LES ÉVÉNEMENTS EN DIRECT
   Elles seront déclenchées par Socket.IO.
========================================================= */

export const annoncerCountdown = (payload) => ({
    type: MANCHE_COUNTDOWN,
    payload,
});

export const annoncerMancheCommencee = (payload) => ({
    type: MANCHE_STARTED,
    payload,
});

export const annoncerNumeroTire = (payload) => ({
    type: MANCHE_NUMBER_DRAWN,
    payload,
});

export const annoncerResultat = (payload) => ({
    type: MANCHE_RESULT,
    payload,
});

export const annoncerRebuy = (payload) => ({
    type: MANCHE_REBUY,
    payload,
});
