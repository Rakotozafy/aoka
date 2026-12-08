import React, { memo } from "react";
import { Box, FormControlLabel, Switch, Typography } from "@mui/material";
import CasinoRoundedIcon from "@mui/icons-material/CasinoRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import Carton from "../../Carton/Carton"
interface MesCartonsSectionProps {
    cartonsUtilisateur: any[];
    partagerCartons: boolean;
    handleTogglePartage: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
    derniersNumeros: number[];
}

export const MesCartonsSection = memo(({
    cartonsUtilisateur,
    partagerCartons,
    handleTogglePartage,
    derniersNumeros,
}: MesCartonsSectionProps) => {
    return (
        <Box>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2, flexWrap: "wrap", gap: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <CasinoRoundedIcon sx={{ color: "#38bdf8", fontSize: 20 }} />
                    <Typography sx={{ fontWeight: 800, color: "#f8fafc", fontSize: { xs: "0.9rem", sm: "1rem" } }}>
                        Mes {cartonsUtilisateur.length} cartons
                    </Typography>
                </Box>
                <FormControlLabel
                    control={<Switch checked={partagerCartons} onChange={handleTogglePartage} color="info" size="small" />}
                    label={
                        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, color: "#cbd5e1", fontSize: ".7rem", fontWeight: 700 }}>
                            {partagerCartons ? <VisibilityRoundedIcon sx={{ color: "#34d399", fontSize: 16 }} /> : <VisibilityOffRoundedIcon sx={{ color: "#f43f5e", fontSize: 16 }} />}
                            {partagerCartons ? "Partagé" : "Masqué"}
                        </Box>
                    }
                />
            </Box>

            <Box sx={{
                display: "grid",
                gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", sm: "repeat(auto-fill, minmax(280px, 1fr))" },
                gap: { xs: 1, sm: 1.5 },
            }}>
                {cartonsUtilisateur.map((carton: any, index: number) => (
                    <Box key={carton?._id || carton?.id || index}
                        sx={{
                            p: { xs: 0.5, sm: 1 }, borderRadius: 2.5,
                            background: "rgba(15, 23, 42, 0.4)",
                            border: "1px solid rgba(255,255,255,0.06)",
                            transition: "all 0.2s ease",
                            "&:hover": { borderColor: "rgba(56,189,248,0.3)" },
                        }}>

                        <Carton
                            carton={carton}
                            titre={`Carton N° ${carton?.numeroGlobal ?? index + 1}`}
                            isSelected={false}
                            estLimiteAtteinte={false}
                            onClick={undefined}
                            colorTheme={undefined}
                            numerosTires={derniersNumeros}
                        />
                    </Box>
                ))}
            </Box>
        </Box>
    );
});