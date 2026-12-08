
import axios from "axios";

/* =========================================================
   CONFIGURATION GÉNÉRALE
========================================================= */
const hostname = window.location.hostname;
// const API_URL = `http://${hostname}:4000/api`;
// const API_URL = "http://192.168.2.106:4000/api";
const API_URL = "https://server-aoka.onrender.com/api";

export const SOCKET_URL = API_URL.replace(/\/api$/, "");


const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/* =========================================================
   INTERCEPTEUR : TOKEN D'AUTHENTIFICATION
========================================================= */

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("loto90_token");


    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* =========================================================
   INTERCEPTEUR : GESTION DES ERREURS API
========================================================= */

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.response?.data?.erreur ||
      (error.code === "ECONNABORTED"
        ? "Le serveur met trop de temps à répondre."
        : error.code === "ERR_NETWORK"
          ? "Impossible de joindre le serveur. Vérifiez votre connexion."
          : error.message) ||
      "Une erreur réseau est survenue.";

    const apiError = new Error(message);

    apiError.status = error.response?.status;
    apiError.code = error.code;
    apiError.data = error.response?.data;

    return Promise.reject(apiError);
  }
);

/* =========================================================
   AUTHENTIFICATION
   Backend : /api/auth
========================================================= */

export const authApi = {
  login: (credentials) =>

    api
      .post("/auth/connexion", {
        pseudo: credentials.pseudo,
        motDePasse: credentials.motDePasse,
      })
      .then((response) => response.data),

  register: (payload) =>
    api
      .post("/auth/inscription", {
        pseudo: payload.pseudo,
        email: payload.email,
        motDePasse: payload.motDePasse,
      })
      .then((response) => response.data),

  profile: () =>
    api.get("/auth/profil").then((response) => response.data),
};

/* =========================================================
   SALLES
   Backend : /api/salles
========================================================= */

export const salleApi = {
  async list() {
    const data = (await api.get("/salles")).data;

    const salles = Array.isArray(data) ? data : data?.salles ?? [];

    if (!Array.isArray(salles)) {
      throw new Error("Format de réponse des salles invalide.");
    }

    return salles;
  },

  detail: (salleId) =>
    api
      .get(`/salles/${encodeURIComponent(salleId)}`)
      .then((response) => response.data),
};

/* =========================================================
   CARTONS
   Backend : /api/cartons
========================================================= */

export const cartonApi = {
  catalogue: (salleId) =>
    api
      .get(
        `/cartons/salle/${encodeURIComponent(salleId)}/catalogue`
      )
      .then((response) => response.data),

  acheter: (salleId, cartonIds) => {
    if (!Array.isArray(cartonIds) || cartonIds.length === 0) {
      return Promise.reject(
        new Error("Sélectionnez au moins un carton.")
      );
    }

    return api
      .post(
        `/cartons/salle/${encodeURIComponent(salleId)}/acheter`,
        { cartonIds }
      )
      .then((response) => response.data);
  },

  async mesCartons(filtres = {}) {
    const params = {};

    if (filtres.salleId) {
      params.salleId = filtres.salleId;
    }

    if (filtres.mancheId) {
      params.mancheId = filtres.mancheId;
    }

    const data = (
      await api.get("/cartons/mes-cartons", { params })
    ).data;

    const cartons = Array.isArray(data)
      ? data
      : data?.cartons ?? [];

    if (!Array.isArray(cartons)) {
      throw new Error("Format de réponse des cartons invalide.");
    }

    return cartons;
  },
};

//Cartons
export const getCartonsGagnantsAPI = async (salleId, mancheId) => {

  const { data } = await axios.get(
    `${API_URL}/cartons/salle/${salleId}/manche/${mancheId}/gagnants`)
  return data;
};

/* =========================================================
   MANCHES
   Backend : /api/manches
========================================================= */

export const mancheApi = {
  mancheActive: (salleId) =>
    api
      .get(
        `/manches/salle/${encodeURIComponent(salleId)}/active`
      )
      .then((response) => response.data),

  detail: (mancheId) =>
    api
      .get(`/manches/${encodeURIComponent(mancheId)}`)
      .then((response) => response.data),
};

/* =========================================================
   EXPORT PAR DÉFAUT
   Permet aussi : import api from "../Api/index.js"
========================================================= */

export default api;
