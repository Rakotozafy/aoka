import React from 'react';
import { Box, Container } from '@mui/material';
import ResultatsSalle from '../components/salles/ResultatsSalle';

export default function TestResultat() {
    // Vos données réelles de test
    const mockResultat = {
        "salleId": "6accded7115b90792e3f1d27",
        "mancheId": "6adf2124e903c92e03d57669",
        "numeroManche": 29,
        "numerosTires": [79, 29, 76, 57, 73, 18, 38, 1, 89, 23, 10, 17, 16, 8, 90, 4, 49, 69, 58, 86, 30, 7, 20, 39, 63, 81, 77, 40, 33, 35, 46, 22, 27, 53, 88, 71, 60, 44, 37, 87, 31, 5, 72, 11, 82, 74, 25, 85, 61, 52, 54, 13, 24, 43, 41, 48, 65, 19, 15, 75, 50, 3, 66, 32, 59, 84, 2, 55, 9, 56, 34, 26, 80, 21, 67, 47, 42, 64, 28, 6, 14, 62, 12, 51],
        "gagnants": [
            { "utilisateur": "6accdd984ddbfb4e2783f572", "type": "QUINE", "carton": "6adf228a446a84c0a93b76dc", "montant": 450 },
            { "utilisateur": "6accdd984ddbfb4e2783f572", "type": "DOUBLE_QUINE", "carton": "6adf228a446a84c0a93b76e2", "montant": 675 },
            { "utilisateur": "6adaf335feda171c82eb6319", "type": "QUINE", "carton": "6adf2298446a84c0a93b772c", "montant": 450 },
            { "utilisateur": "6adaf335feda171c82eb6319", "type": "CARTON_PLEIN", "carton": "6adf2298446a84c0a93b772e", "montant": 2250 }
        ],
        "gains": { "6accdd984ddbfb4e2783f572": 1125, "6adaf335feda171c82eb6319": 3375 },
        "prixTotal": 4500,
        "resultEndsAt": new Date(Date.now() + 20000).toISOString()
    };

    // Mapping des utilisateurs présents dans les résultats
    const mockUtilisateursMap = new Map([
        ["6accdd984ddbfb4e2783f572", { pseudo: "TojoTiana", avatar: "" }],
        ["6adaf335feda171c82eb6319", { pseudo: "Joueur_Test", avatar: "" }]
    ]);

    // Liste des cartons de l'utilisateur (incluant ceux mentionnés dans les gagnants pour tester l'effet néon)
    const mockMesCartons = [
        {
            _id: "6adf228a446a84c0a93b76dc",
            numeroGlobal: 1,
            grille: [
                [1, 13, 0, 0, 42, 51, 0, 0, 86],
                [0, 0, 25, 32, 0, 0, 61, 71, 83],
                [0, 14, 0, 38, 47, 53, 0, 72, 0]
            ]
        },
        {
            _id: "6adf228a446a84c0a93b76e2",
            numeroGlobal: 2,
            grille: [
                [2, 0, 21, 0, 44, 0, 60, 0, 88],
                [5, 11, 24, 37, 45, 0, 0, 0, 0],
                [8, 13, 0, 0, 46, 52, 69, 0, 0]
            ]
        }
    ];

    return (
        <Container maxWidth="lg" sx={{ py: 4, bgcolor: '#030712', minHeight: '100vh' }}>
            <Box sx={{ mb: 3 }}>
                <h2 style={{ color: '#fff' }}>Test des Résultats avec vos données réelles</h2>
                {JSON.stringify(mockResultat)}
            </Box>
            {/* <ResultatsSalle
                resultat={mockResultat}
                utilisateursMap={mockUtilisateursMap}
                mesCartons={mockMesCartons}
            /> */}
        </Container>
    );
}