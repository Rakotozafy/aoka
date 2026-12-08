import React, { useState } from 'react';
import { Box, Container } from '@mui/material';
import TirageLive from '../../components/salles/TirageLive'; // Adaptez le chemin d'import selon votre arborescence

export default function TestResultat() {
    // Données factices pour simuler le tirage en direct
    const mockDerniersNumeros = [12, 45, 23, 67, 89, 34, 5, 78, 19, 56];
    const mockDernierNumeroTire = 56;

    // Faux cartons de l'utilisateur connecté
    const mockCartonsUtilisateur = [
        {
            _id: "carton_user_1",
            numeroGlobal: 101,
            grille: [
                [12, 22, 33, 45, 60, 15, 25, 35, 50],
                [23, 11, 21, 31, 41, 16, 26, 36, 51],
                [78, 12, 22, 32, 42, 17, 27, 37, 52]
            ]
        },
        {
            _id: "carton_user_1",
            numeroGlobal: 101,
            grille: [
                [12, 22, 33, 45, 60, 15, 25, 35, 50],
                [23, 11, 21, 31, 41, 16, 26, 36, 51],
                [78, 12, 22, 32, 42, 17, 27, 37, 52]
            ]
        },
        {
            _id: "carton_user_1",
            numeroGlobal: 101,
            grille: [
                [12, 22, 33, 45, 60, 15, 25, 35, 50],
                [23, 11, 21, 31, 41, 16, 26, 36, 51],
                [78, 12, 22, 32, 42, 17, 27, 37, 52]
            ]
        },
        {
            _id: "carton_user_1",
            numeroGlobal: 101,
            grille: [
                [12, 22, 33, 45, 60, 15, 25, 35, 50],
                [23, 11, 21, 31, 41, 16, 26, 36, 51],
                [78, 12, 22, 32, 42, 17, 27, 37, 52]
            ]
        },
        {
            _id: "carton_user_1",
            numeroGlobal: 101,
            grille: [
                [12, 22, 33, 45, 60, 15, 25, 35, 50],
                [23, 11, 21, 31, 41, 16, 26, 36, 51],
                [78, 12, 22, 32, 42, 17, 27, 37, 52]
            ]
        }
    ];

    // Faux joueurs connectés à la manche (avec des cartons simulés pour le mode spectateur)
    const mockJoueursManche = [
        {
            _id: "user_2",
            pseudo: "TojoTiana",
            avatar: "",
            partagerCartons: true,
            cartons: [
                {
                    _id: "carton_player_2_1",
                    numeroGlobal: 202,
                    grille: [
                        [5, 14, 28, 39, 70, 10, 20, 30, 40],
                        [19, 13, 23, 33, 43, 15, 25, 35, 45],
                        [56, 11, 21, 31, 41, 12, 22, 32, 42]
                    ]
                }
            ]
        },
        {
            _id: "user_3",
            pseudo: "Sarah_974",
            avatar: "",
            partagerCartons: true,
            cartons: [
                {
                    _id: "carton_player_3_1",
                    numeroGlobal: 303,
                    grille: [
                        [34, 12, 22, 32, 42, 11, 21, 31, 41],
                        [67, 13, 23, 33, 43, 14, 24, 34, 44],
                        [89, 15, 25, 35, 45, 16, 26, 36, 46]
                    ]
                }
            ]
        },
        {
            _id: "user_4",
            pseudo: "JoueurMasque",
            avatar: "",
            partagerCartons: false, // Ne partage pas ses cartons
            cartons: []
        }
    ];

    return (
        <Container maxWidth="lg" sx={{ py: 4, bgcolor: '#030712', minHeight: '100vh' }}>
            <Box sx={{ mb: 3 }}>
                <h2 style={{ color: '#fff' }}>Mode Simulation - Test du Tirage Live</h2>
            </Box>

            {/* <TirageLive
                salleNom="Salon VIP - Manche #29"
                derniersNumeros={mockDerniersNumeros}
                dernierNumeroTire={mockDernierNumeroTire}
                cartonsUtilisateur={mockCartonsUtilisateur}
                cartonsUtilisateurs={mockCartonsUtilisateur}
                joueursManche={mockJoueursManche}
            /> */}
        </Container>
    );
}