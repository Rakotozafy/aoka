
import { cartonApi, getCartonsGagnantsAPI } from "../Api/index.js";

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

import { AUTH_BALANCE_UPDATE } from "../Constants/authConstants.js";

/* =========================================================
   CATALOGUE DES CARTONS DISPONIBLES DANS UNE SALLE
========================================================= */

export const chargerCatalogueCartons =
    (salleId) => async (dispatch) => {
        dispatch({ type: CARTONS_CATALOGUE_REQUEST });

        try {
            const data = await cartonApi.catalogue(salleId);

            dispatch({
                type: CARTONS_CATALOGUE_SUCCESS,
                payload: data.cartons || [],
            });

            return data;
        } catch (error) {
            dispatch({
                type: CARTONS_CATALOGUE_FAIL,
                payload: error.message || "Impossible de charger le catalogue.",
            });

            throw error;
        }
    };

/* =========================================================
   ACHETER LES CARTONS SÉLECTIONNÉS
   cartonIds = tableau des identifiants du catalogue
========================================================= */

export const acheterCartons =
    (salleId, cartonIds) => async (dispatch) => {
        dispatch({ type: CARTONS_ACHAT_REQUEST });

        try {
            const data = await cartonApi.acheter(salleId, cartonIds);

            dispatch({
                type: CARTONS_ACHAT_SUCCESS,
                payload: data,
            });

            if (data.solde !== undefined) {
                dispatch({
                    type: AUTH_BALANCE_UPDATE,
                    payload: data.solde,
                });
            }

            return data;
        } catch (error) {
            dispatch({
                type: CARTONS_ACHAT_FAIL,
                payload: error.message || "L'achat des cartons a échoué.",
            });

            throw error;
        }
    };

/* =========================================================
   MES CARTONS ACHETÉS
   filtres facultatifs : { salleId } ou { mancheId }
========================================================= */

export const chargerMesCartons =
    (filtres = {}) =>
        async (dispatch) => {
            dispatch({ type: MES_CARTONS_REQUEST });

            try {
                const cartons = await cartonApi.mesCartons(filtres);

                dispatch({
                    type: MES_CARTONS_SUCCESS,
                    payload: cartons,
                });

                return cartons;
            } catch (error) {
                dispatch({
                    type: MES_CARTONS_FAIL,
                    payload: error.message || "Impossible de charger vos cartons.",
                });

                throw error;
            }
        };

//Carton gagnants 
export const chargerCartonsGagnants =
    (salleId, mancheId) => async (dispatch) => {
        try {
            dispatch({
                type: CARTONS_GAGNANTS_REQUEST,
            });

            if (!salleId || !mancheId) {
                throw new Error(
                    'La salle et la manche sont obligatoires.'
                );
            }

            const data = await getCartonsGagnantsAPI(
                salleId,
                mancheId
            );

            if (!data?.succes) {
                throw new Error(
                    data?.message ||
                    'Impossible de récupérer les cartons gagnants.'
                );
            }

            dispatch({
                type: CARTONS_GAGNANTS_SUCCESS,
                payload: data,
            });

            return data;
        } catch (error) {
            const message =
                error.response?.data?.message ||
                error.message ||
                'Erreur lors du chargement des cartons gagnants.';

            dispatch({
                type: CARTONS_GAGNANTS_FAIL,
                payload: message,
            });

            throw error;
        }
    };

export const resetCartonsGagnants = () => ({
    type: CARTONS_GAGNANTS_RESET,
});
