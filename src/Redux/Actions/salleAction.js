
import { salleApi } from "../Api/index.js";

import {
  SALLES_REQUEST,
  SALLES_SUCCESS,
  SALLES_FAIL,
  SALLE_DETAIL_REQUEST,
  SALLE_DETAIL_SUCCESS,
  SALLE_DETAIL_FAIL,
} from "../Constants/salleConstants.js";

/* =========================================================
   LISTE DES SALLES
========================================================= */

export const chargerSalles = () => async (dispatch) => {
  dispatch({ type: SALLES_REQUEST });

  try {
    const salles = await salleApi.list();

    dispatch({
      type: SALLES_SUCCESS,
      payload: salles,
    });

    return salles;
  } catch (error) {
    dispatch({
      type: SALLES_FAIL,
      payload: error.message || "Impossible de charger les salles.",
    });

    throw error;
  }
};

/* =========================================================
   DÉTAIL D'UNE SALLE
========================================================= */

export const chargerSalle = (salleId) => async (dispatch) => {
  dispatch({ type: SALLE_DETAIL_REQUEST });

  try {
    const data = await salleApi.detail(salleId);

    dispatch({
      type: SALLE_DETAIL_SUCCESS,
      payload: data,
    });

    return data;
  } catch (error) {
    dispatch({
      type: SALLE_DETAIL_FAIL,
      payload: error.message || "Impossible de charger cette salle.",
    });

    throw error;
  }
};
