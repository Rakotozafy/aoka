
export interface User {
    id?: string;
    _id?: string;
    pseudo: string;
    email?: string;
    solde?: number;
  }
  
  export interface Salle {
    _id: string;
    id?: string;
    nom: string;
    code?: string;
    statut: string;
    prixCarton: number;
    minimumJoueurs?: number;
    maxCartonsParJoueur?: number;
    mancheActuelle?: number;
  }
  
  export interface Carton {
    _id: string;
    salle: string;
    manche: string;
    utilisateur: string;
    numeros: number[][];
    prix: number;
    statut: 'PAYE' | 'GAGNANT';
    annonces: string[];
  }
  
  export interface RootState {
    auth: {
      token: string | null;
      utilisateur: User | null;
      loading: boolean;
      error: string | null;
      isAuthenticated: boolean;
    };
  
    salles: {
      items: Salle[];
      current: unknown;
      myCards: Carton[];
      transactions: unknown[];
      loading: boolean;
      error: string | null;
      socketConnected: boolean;
      live: Record<string, any>;
    };
  }
  