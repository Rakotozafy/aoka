import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Box, Paper } from "@mui/material";
import { BoulierTirage } from "./Live/BoulierTirage";
import { MesCartonsSection } from "./Live/MesCartonsSection";

interface TirageLiveProps {
    salleNom?: string;
    derniersNumeros?: number[];
    dernierNumeroTire?: number | null;
    cartonsUtilisateur?: any[];
    resultat?: any;
    manche?: any[];
    utilisateursMap?: Map<string, any>;
    statut?: string;
    // 1. Ajouter le typage correct de la fonction reçue du hook
    togglePartagerCartons: (partager: boolean, callback?: (res: any) => void) => void;
    // 2. Optionnel mais recommandé : l'état actuel de partage du joueur connecté
    partagerCartonsActuel?: boolean;
}

const getGrille = (carton: any): any[][] => {
    const grille = carton?.grille ?? carton?.matrice;
    return Array.isArray(grille) ? grille : [];
};

function TirageLive({
    derniersNumeros = [],
    dernierNumeroTire = null,
    cartonsUtilisateur = [],
    resultat,
    manche = [],
    utilisateursMap,
    statut,
    togglePartagerCartons,
    partagerCartonsActuel = true // Valeur par défaut
}: TirageLiveProps) {
    const tirageRef = useRef<HTMLDivElement | null>(null);
    const boulierRef = useRef<HTMLDivElement | null>(null);

    // 3. Optionnel : si vous voulez un état local optimiste ou synchronisé
    const [partagerCartons, setPartagerCartons] = useState(partagerCartonsActuel);
    const [openGrilleModal, setOpenGrilleModal] = useState(false);

    // Synchroniser si la prop change depuis le parent/hook
    useEffect(() => {
        setPartagerCartons(partagerCartonsActuel);
    }, [partagerCartonsActuel]);

    useEffect(() => {
        if (window.innerWidth <= 600) {
            const timer = setTimeout(() => {
                tirageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }, 300);
            return () => clearTimeout(timer);
        }
    }, []);

    const secouerBoulier = useCallback(() => {
        const element = boulierRef.current;
        if (!element) return;

        element.animate([
            { transform: "translate(0, 0) rotate(0deg)" },
            { transform: "translate(-14px, -3px) rotate(-9deg)" },
            { transform: "translate(14px, 3px) rotate(9deg)" },
            { transform: "translate(-12px, 2px) rotate(-8deg)" },
            { transform: "translate(12px, -2px) rotate(8deg)" },
            { transform: "translate(-9px, 1px) rotate(-6deg)" },
            { transform: "translate(9px, -1px) rotate(6deg)" },
            { transform: "translate(-5px, 0) rotate(-3deg)" },
            { transform: "translate(5px, 0) rotate(3deg)" },
            { transform: "translate(0, 0) rotate(0deg)" }
        ], { duration: 800, easing: "ease-in-out" });
    }, []);

    const numerosTiresSet = useMemo(() => new Set(derniersNumeros), [derniersNumeros]);

    const numerosRestants = useMemo(() =>
        Array.from({ length: 90 }, (_, i) => i + 1).filter((numero) => !numerosTiresSet.has(numero)),
        [numerosTiresSet]
    );

    const numerosDeMesCartons = useMemo(() => {
        const numeros = new Set<number>();
        cartonsUtilisateur.forEach((carton) => {
            getGrille(carton).forEach((ligne) => {
                ligne.forEach((numero) => {
                    if (typeof numero === "number" && numero > 0) {
                        numeros.add(numero);
                    }
                });
            });
        });
        return numeros;
    }, [cartonsUtilisateur]);

    const handleTogglePartage = useCallback((_event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
        // Mise à jour optimiste de l'UI
        setPartagerCartons(checked);

        togglePartagerCartons(checked, (response) => {
            if (!response?.ok) {
                console.error("Échec de la mise à jour du partage :", response?.message);
                // En cas d'échec, on remet l'ancien état
                setPartagerCartons(!checked);
            }
        });
    }, [togglePartagerCartons]);

    return (
        <Box ref={tirageRef} sx={{ width: "100%", maxWidth: 1200, mx: "auto", px: { xs: 0.75, sm: 2, md: 3 }, py: { xs: 1.5, sm: 3 }, boxSizing: "border-box" }}>
            <Paper elevation={0} sx={{
                p: { xs: 1.25, sm: 3, md: 4 },
                borderRadius: { xs: 2.5, sm: 4 },
                background: "linear-gradient(145deg, #020617 0%, #090d19 100%)",
                border: "1px solid rgba(56, 189, 248, 0.12)",
                boxShadow: "0 20px 40px -10px rgba(0, 0, 0, 0.8)",
                color: "#f8fafc", position: "relative", overflow: "hidden",
            }}>
                {/* 1er Composant : Le Tirage & Boulier */}
                <BoulierTirage
                    derniersNumeros={derniersNumeros}
                    dernierNumeroTire={dernierNumeroTire}
                    numerosRestants={numerosRestants}
                    numerosDeMesCartons={numerosDeMesCartons}
                    numerosTiresSet={numerosTiresSet}
                    openGrilleModal={openGrilleModal}
                    setOpenGrilleModal={setOpenGrilleModal}
                    boulierRef={boulierRef}
                    secouerBoulier={secouerBoulier}
                    resultat={resultat}
                    manche={manche || []}
                    utilisateursMap={utilisateursMap || new Map()}
                    statut={statut}
                />

                {/* 2ème Composant : Les Cartons Utilisateur */}
                <MesCartonsSection
                    cartonsUtilisateur={cartonsUtilisateur}
                    partagerCartons={partagerCartons}
                    handleTogglePartage={handleTogglePartage}
                    derniersNumeros={derniersNumeros}
                />
            </Paper>
        </Box>
    );
}

export default React.memo(TirageLive);