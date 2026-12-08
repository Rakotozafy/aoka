
import { useEffect, useRef, useState } from "react";
import {
    Dialog,
    DialogContent,
    Box,
    Typography,
    IconButton,
    Slide,
} from "@mui/material";

import type { TransitionProps } from "@mui/material/transitions";

import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import AutoAwesomeRoundedIcon from "@mui/icons-material/AutoAwesomeRounded";
import CelebrationRoundedIcon from "@mui/icons-material/CelebrationRounded";
import MilitaryTechRoundedIcon from "@mui/icons-material/MilitaryTechRounded";


import type { ReactElement } from "react";

interface Gagnant {
    mancheId?: string;
    type: "QUINE" | "DOUBLE_QUINE" | "CARTON_PLEIN";
    pseudo?: string;
    utilisateur?: {
        _id?: string;
        pseudo?: string;
    } | string;
    carton?: string;
    montant?: number;
}

interface NotificationProps {
    gagnants: Gagnant[];
    mancheId?: string;
}

const Transition = (props: TransitionProps & {
    children: ReactElement;
}) => <Slide direction="down" {...props} />;

export default function Notification({
    gagnants,
    mancheId,
}: NotificationProps) {
    const [notification, setNotification] = useState<Gagnant | null>(null);
    const [open, setOpen] = useState(false);

    const queue = useRef<Gagnant[]>([]);
    const processed = useRef(new Set<string>());
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const openRef = useRef(false);

    useEffect(() => {
        gagnants.forEach((gagnant) => {
            const utilisateurId =
                typeof gagnant.utilisateur === "object"
                    ? gagnant.utilisateur?._id
                    : gagnant.utilisateur;

            const pseudo =
                gagnant.pseudo ||
                (typeof gagnant.utilisateur === "object"
                    ? gagnant.utilisateur?.pseudo
                    : undefined) ||
                "Joueur";

            if (!utilisateurId || !gagnant.type) return;

            const key = [
                gagnant.mancheId || mancheId || "",
                gagnant.type,
                utilisateurId,
            ].join(":");

            if (processed.current.has(key)) return;

            processed.current.add(key);

            queue.current.push({
                ...gagnant,
                pseudo,
            });
        });

        if (!openRef.current && queue.current.length > 0) {
            afficherSuivant();
        }
    }, [gagnants, mancheId]);

    const afficherSuivant = () => {
        const suivant = queue.current.shift();

        if (!suivant) return;

        setNotification(suivant);
        setOpen(true);
        openRef.current = true;
    };

    const fermer = () => {
        setOpen(false);
        openRef.current = false;

        if (timer.current) {
            clearTimeout(timer.current);
        }

        timer.current = setTimeout(() => {
            setNotification(null);
            afficherSuivant();
        }, 350);
    };

    useEffect(() => {
        if (!open) return;

        timer.current = setTimeout(fermer, 6000);

        return () => {
            if (timer.current) clearTimeout(timer.current);
        };
    }, [open, notification]);

    useEffect(() => {
        return () => {
            if (timer.current) clearTimeout(timer.current);
        };
    }, []);

    const type = notification?.type;

    const titre =
        type === "QUINE"
            ? "QUINE !"
            : type === "DOUBLE_QUINE"
                ? "DOUBLE QUINE !"
                : "CARTON PLEIN !";

    const description =
        type === "QUINE"
            ? "le Quine"
            : type === "DOUBLE_QUINE"
                ? "le Double Quine"
                : "le Carton plein";

    if (!notification) return null;

    return (
        <Dialog
            open={open}
            onClose={fermer}
            slots={{
                transition: Transition,
            }}
            sx={{
                "& .MuiDialog-paper": {
                    width: "min(430px, 94vw)",
                    m: 2,
                    overflow: "hidden",
                    borderRadius: "25px",
                    color: "#fff",
                    background:
                        "linear-gradient(145deg, #17102B 0%, #0B1022 55%, #101B35 100%)",
                    border: "1px solid rgba(164,105,255,.55)",
                    boxShadow: "0 0 45px rgba(130,65,255,.35)",
                },
            }}
        >
            <DialogContent sx={{ p: 0 }}>
                <Box
                    sx={{
                        position: "relative",
                        overflow: "hidden",
                        px: 3,
                        py: 3,
                        textAlign: "center",
                        background:
                            "radial-gradient(circle at 50% 0%, rgba(139,92,246,.28), transparent 65%)",
                    }}
                >
                    <IconButton
                        onClick={fermer}
                        sx={{
                            position: "absolute",
                            right: 10,
                            top: 10,
                            color: "#C8B8E8",
                            bgcolor: "rgba(255,255,255,.07)",
                        }}
                    >
                        <CloseRoundedIcon />
                    </IconButton>

                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            gap: 1,
                            mb: 2,
                        }}
                    >
                        <AutoAwesomeRoundedIcon sx={{ color: "#B794FF" }} />

                        <Typography
                            sx={{
                                fontSize: 11,
                                fontWeight: 900,
                                letterSpacing: 2,
                                color: "#C9B5FF",
                            }}
                        >
                            LOTO 90 PREMIUM
                        </Typography>

                        <AutoAwesomeRoundedIcon sx={{ color: "#B794FF" }} />
                    </Box>

                    <Box
                        sx={{
                            width: 94,
                            height: 94,
                            mx: "auto",
                            mb: 2,
                            borderRadius: "50%",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            background:
                                "linear-gradient(145deg, #F9D976, #F39B32)",
                            boxShadow: "0 0 30px rgba(255,194,75,.5)",
                            animation: "winnerPulse 1.8s infinite",
                            "@keyframes winnerPulse": {
                                "0%,100%": { transform: "scale(1)" },
                                "50%": { transform: "scale(1.08)" },
                            },
                        }}
                    >
                        <EmojiEventsRoundedIcon
                            sx={{ fontSize: 58, color: "#4B2860" }}
                        />
                    </Box>

                    <Typography
                        sx={{
                            fontSize: 12,
                            fontWeight: 900,
                            letterSpacing: 3,
                            color: "#F6CE75",
                            mb: 1,
                        }}
                    >
                        {titre}
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: { xs: 27, sm: 32 },
                            fontWeight: 1000,
                            letterSpacing: 1,
                            lineHeight: 1.2,
                            color: "#fff",
                            textShadow:
                                "0 0 18px rgba(167,139,250,.6)",
                            overflowWrap: "anywhere",
                        }}
                    >
                        {notification.pseudo}
                    </Typography>

                    <Typography
                        sx={{ mt: 1, fontSize: 14, color: "#C8BCE0" }}
                    >
                        Félicitations ! Tu viens de remporter
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: 17,
                            fontWeight: 900,
                            color: "#F6CE75",
                        }}
                    >
                        {description}
                    </Typography>

                    <Box
                        sx={{
                            mt: 3,
                            py: 1.5,
                            px: 2,
                            borderRadius: "14px",
                            border: "1px solid rgba(167,139,250,.3)",
                            background: "rgba(139,92,246,.12)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 1,
                        }}
                    >
                        <CelebrationRoundedIcon
                            sx={{ color: "#F6CE75" }}
                        />

                        <Typography
                            sx={{
                                fontSize: 11,
                                fontWeight: 900,
                                letterSpacing: 1,
                                color: "#D9C8FF",
                            }}
                        >
                            BRAVO À NOTRE GAGNANT !
                        </Typography>

                        <MilitaryTechRoundedIcon
                            sx={{ color: "#F6CE75" }}
                        />
                    </Box>

                    <Typography
                        sx={{
                            mt: 2,
                            fontSize: 10,
                            color: "rgba(220,210,245,.5)",
                            letterSpacing: 1,
                        }}
                    >
                        ANNONCE OFFICIELLE DE LA SALLE
                    </Typography>
                </Box>
            </DialogContent>
        </Dialog>
    );
}
