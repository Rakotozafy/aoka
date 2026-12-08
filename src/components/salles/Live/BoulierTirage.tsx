import React, { memo, useEffect, useRef } from "react";
import { Box, Button, Chip, Fade, Modal, Typography } from "@mui/material";
import CasinoRoundedIcon from "@mui/icons-material/CasinoRounded";
import GridViewRoundedIcon from "@mui/icons-material/GridViewRounded";
import Closerounded from "@mui/icons-material/CloseRounded";
import ResultatsSalle from "../ResultatsSalle";

// Boulier 2D optimisé
interface Boulier2DProps {
    numerosRestants: number[];
}

const Boulier2D = memo(({ numerosRestants }: Boulier2DProps) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const numerosRef = useRef(numerosRestants);

    useEffect(() => {
        numerosRef.current = numerosRestants;
    }, [numerosRestants]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");
        if (!canvas || !ctx) return;

        let width = 340, height = 150;
        let animationFrameId: number;
        const radius = 8.5;

        const boules = Array.from({ length: 90 }, (_, i) => {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.2 + Math.random() * 1.5;
            return {
                numero: i + 1,
                x: 30 + Math.random() * 280,
                y: 20 + Math.random() * 60,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                green: (i + 1) % 2 === 0,
            };
        });

        const resizeObserver = new ResizeObserver(([entry]) => {
            const dpr = window.devicePixelRatio || 1;
            width = entry.contentRect.width;
            height = entry.contentRect.height;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            boules.forEach(b => {
                b.x = Math.max(radius, Math.min(width - radius, b.x));
                b.y = Math.max(radius, Math.min(height - radius, b.y));
            });
        });

        if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);

        const update = () => {
            ctx.clearRect(0, 0, width, height);
            const active = boules.filter(b => numerosRef.current.includes(b.numero));

            active.forEach(b => {
                b.x += b.vx;
                b.y += b.vy;

                if (b.x < radius || b.x > width - radius) {
                    b.vx *= -1;
                    b.x = Math.max(radius, Math.min(width - radius, b.x));
                }
                if (b.y < radius || b.y > height - radius) {
                    b.vy *= -1;
                    b.y = Math.max(radius, Math.min(height - radius, b.y));
                }
            });


            const restitution = 0.95; // Rebond presque élastique
            const minDistance = radius * 2;

            for (let i = 0; i < active.length; i++) {
                for (let j = i + 1; j < active.length; j++) {
                    const a = active[i];
                    const b = active[j];

                    const dx = b.x - a.x;
                    const dy = b.y - a.y;

                    const distanceSquared = dx * dx + dy * dy;

                    if (distanceSquared >= minDistance * minDistance) continue;

                    const distance = Math.sqrt(distanceSquared);

                    // Direction de collision
                    const nx = distance > 0 ? dx / distance : 1;
                    const ny = distance > 0 ? dy / distance : 0;

                    // Correction du chevauchement
                    const overlap = minDistance - distance;
                    const correction = overlap / 2;

                    a.x -= nx * correction;
                    a.y -= ny * correction;

                    b.x += nx * correction;
                    b.y += ny * correction;

                    // Vitesse relative
                    const relativeVelocityX = b.vx - a.vx;
                    const relativeVelocityY = b.vy - a.vy;

                    const velocityAlongNormal =
                        relativeVelocityX * nx +
                        relativeVelocityY * ny;

                    // Ne pas recalculer le rebond si elles s'éloignent
                    if (velocityAlongNormal >= 0) continue;

                    // Impulsion de collision (masses identiques)
                    const impulse = -(1 + restitution) * velocityAlongNormal / 2;

                    const impulseX = impulse * nx;
                    const impulseY = impulse * ny;

                    a.vx -= impulseX;
                    a.vy -= impulseY;

                    b.vx += impulseX;
                    b.vy += impulseY;
                }
            }
            const minSpeed = 1.2;

            const normalizeSpeed = (b: typeof boules[number]) => {
                const speed = Math.hypot(b.vx, b.vy);

                if (speed < minSpeed) {
                    const angle = Math.random() * Math.PI * 2;
                    b.vx = Math.cos(angle) * minSpeed;
                    b.vy = Math.sin(angle) * minSpeed;
                }
            };
            active.forEach(normalizeSpeed);
            active.forEach(b => {
                ctx.beginPath();
                ctx.arc(b.x, b.y, radius, 0, Math.PI * 2);
                ctx.fillStyle = b.green ? "#059669" : "#ffffff";
                ctx.fill();
                ctx.strokeStyle = "rgba(0,0,0,0.3)";
                ctx.lineWidth = 1;
                ctx.stroke();

                ctx.fillStyle = b.green ? "#ffffff" : "#0f172a";
                ctx.font = "bold 9px sans-serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(String(b.numero), b.x, b.y);
            });

            animationFrameId = requestAnimationFrame(update);
        };

        animationFrameId = requestAnimationFrame(update);

        return () => {
            cancelAnimationFrame(animationFrameId);
            resizeObserver.disconnect();
        };
    }, []);

    return <canvas ref={canvasRef} style={{ width: "100%", height: "100%", display: "block" }} />;
});

interface BoulierTirageProps {
    derniersNumeros: number[];
    dernierNumeroTire: number | null;
    numerosRestants: number[];
    numerosDeMesCartons: Set<number>;
    numerosTiresSet: Set<number>;
    openGrilleModal: boolean;
    setOpenGrilleModal: (open: boolean) => void;
    boulierRef: React.RefObject<HTMLDivElement | null>;
    secouerBoulier: () => void;
    //resultat
    resultat: any;
    manche: any[];
    utilisateursMap: Map<any, any>;
    statut: string;
}

export const BoulierTirage = memo(({
    derniersNumeros,
    dernierNumeroTire,
    numerosRestants,
    numerosDeMesCartons,
    numerosTiresSet,
    openGrilleModal,
    setOpenGrilleModal,
    boulierRef,
    secouerBoulier,
    //resuktat
    resultat,
    manche,
    utilisateursMap,
    statut,
}: BoulierTirageProps) => {
    return (
        <>
            {/* En-tête responsive du tirage */}
            <Box sx={{
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                // flexDirection: statut === "RESULT"
                //     ? "column"
                //     : { xs: "column", sm: "row" },
                alignItems: "center",
                justifyContent: "space-between",
                gap: { xs: 1.5, sm: 2 },
                mb: { xs: 2, sm: 3 },
                p: { xs: 1.25, sm: 2 },
                borderRadius: 3,
                background: "rgba(15, 23, 42, 0.6)",
                border: "1px solid rgba(56, 189, 248, 0.18)",
                backdropFilter: "blur(10px)",
            }}>

                {/* Affichage conditionnel : Boulier ou Résultats */}
                {statut === "RESULT" ? (
                    <Box sx={{ width: "100%" }}>
                        <ResultatsSalle
                            resultat={resultat}
                            manche={manche || []}
                            utilisateursMap={utilisateursMap || new Map()}
                        />
                    </Box>
                ) : (
                    <>

                        {/* Boulier 2D Aéré */}
                        <Box
                            ref={boulierRef}
                            sx={{
                                width: { xs: "100%", sm: 260, md: 340 },
                                height: 150,
                                flex: "0 0 auto",
                                borderRadius: "16px",
                                position: "relative",
                                overflow: "hidden",
                                border: "2px solid rgba(56, 189, 248, 0.6)",
                                background: "radial-gradient(circle at 35% 35%, rgba(56,189,248,0.18), rgba(3,7,18,0.95) 75%)",
                                boxShadow: "inset 0 0 30px rgba(56,189,248,0.3), 0 8px 20px rgba(0,0,0,0.5)",
                                willChange: "transform",
                            }}
                        >
                            <Boulier2D numerosRestants={numerosRestants} />
                        </Box>
                    </>
                )}
                {/* Commandes et Dernier Numéro */}
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: { xs: "100%", sm: "auto" }, gap: 1.5 }}>
                    <Box sx={{
                        display: "flex", alignItems: "center", gap: 1.25,
                        px: { xs: 1.5, sm: 2 }, py: 1, borderRadius: 2.5,
                        background: "rgba(244, 63, 94, 0.15)",
                        border: "1px solid rgba(244, 63, 94, 0.4)",
                        boxShadow: "0 0 20px rgba(244, 63, 94, 0.15)",
                        flex: { xs: 1, sm: "unset" },
                        justifyContent: { xs: "center", sm: "flex-start" }
                    }}>
                        <Typography sx={{ fontWeight: 900, color: "#fda4af", fontSize: ".75rem", letterSpacing: "0.05em" }}>
                            DERNIER
                        </Typography>
                        <Box sx={{
                            width: 38, height: 38, borderRadius: "50%",
                            display: "grid", placeItems: "center",
                            background: "radial-gradient(circle at 30% 30%, #fb7185, #be123c)",
                            color: "#fff", fontWeight: 900, fontSize: "1.15rem",
                            boxShadow: "inset -2px -2px 6px rgba(0,0,0,0.5), 0 0 15px rgba(244,63,94,0.6)",
                        }}>
                            {dernierNumeroTire ?? "--"}
                        </Box>
                    </Box>

                    {statut === "PLAYING" && (
                        <Button
                            onClick={secouerBoulier}
                            sx={{
                                minWidth: 42,
                                width: 42,
                                height: 42,
                                borderRadius: 2.5,
                                color: "#38bdf8",
                                background: "rgba(56,189,248,0.1)",
                                border: "1px solid rgba(56,189,248,0.3)"
                            }}
                        >
                            <CasinoRoundedIcon />
                        </Button>
                    )}

                    <Button onClick={() => setOpenGrilleModal(true)} sx={{ minWidth: 42, width: 42, height: 42, borderRadius: 2.5, color: "#38bdf8", background: "rgba(56,189,248,0.1)", border: "1px solid rgba(56,189,248,0.3)" }}>
                        <GridViewRoundedIcon />
                    </Button>
                </Box>
            </Box>

            {/* Historique */}
            <Box sx={{ mb: { xs: 2, sm: 3 }, p: { xs: 1.25, sm: 2 }, borderRadius: 3, background: "rgba(3, 7, 18, 0.3)", border: "1px solid rgba(255,255,255,0.04)" }}>
                <Typography variant="subtitle2" sx={{ color: "#94a3b8", fontWeight: 700, mb: 1, fontSize: ".85rem" }}>
                    Historique ({derniersNumeros.length}/90)
                </Typography>
                <Box sx={{
                    display: "flex", flexWrap: "nowrap", gap: 1, overflowX: "auto", py: 0.5,
                    "&::-webkit-scrollbar": { height: 4 },
                    "&::-webkit-scrollbar-thumb": { bgcolor: "#1e293b", borderRadius: 2 }
                }}>
                    {derniersNumeros.length ? [...derniersNumeros].reverse().map((numero, index) => {
                        const estDernier = index === 0;
                        const estSurCarton = numerosDeMesCartons.has(numero);
                        return (
                            <Chip
                                key={`${numero}-${index}`}
                                label={numero}
                                sx={{
                                    minWidth: 34, width: 34, height: 34, flexShrink: 0, borderRadius: 2,
                                    fontWeight: 800, fontSize: ".85rem", color: "#fff",
                                    background: estSurCarton ? "#059669" : estDernier ? "#0284c7" : "#0f172a",
                                    border: "1px solid",
                                    borderColor: estSurCarton ? "#34d399" : estDernier ? "#38bdf8" : "rgba(255,255,255,0.06)",
                                    "& .MuiChip-label": { px: 0, overflow: "visible" },
                                }}
                            />
                        );
                    }) : (
                        <Typography variant="body2" sx={{ color: "#64748b", fontStyle: "italic", fontSize: "0.85rem" }}>En attente...</Typography>
                    )}
                </Box>
            </Box>

            {/* Modal Grille Globale */}
            <Modal open={openGrilleModal} onClose={() => setOpenGrilleModal(false)} closeAfterTransition>
                <Fade in={openGrilleModal}>
                    <Box sx={{
                        position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)",
                        width: { xs: "94%", sm: 560 }, maxHeight: "90vh", overflowY: "auto",
                        bgcolor: "#0b101d", color: "#f8fafc", border: "1px solid rgba(56,189,248,.25)",
                        borderRadius: { xs: 2.5, sm: 3.5 }, boxShadow: "0 30px 70px rgba(0,0,0,.9)", p: { xs: 1.5, sm: 3 },
                    }}>
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, mb: 2 }}>
                            <Typography sx={{ fontWeight: 900, display: "flex", alignItems: "center", gap: 1, fontSize: { xs: ".9rem", sm: "1.2rem" } }}>
                                <GridViewRoundedIcon sx={{ color: "#38bdf8" }} /> Grille globale
                            </Typography>
                            <Button onClick={() => setOpenGrilleModal(false)} sx={{ color: "#94a3b8", minWidth: 34, p: 0.5 }}>
                                <Closerounded />
                            </Button>
                        </Box>
                        <Box sx={{ display: "grid", gridTemplateColumns: "repeat(10,minmax(0,1fr))", gap: { xs: 0.5, sm: 0.8 } }}>
                            {Array.from({ length: 90 }, (_, index) => index + 1).map((numero) => {
                                const tire = numerosTiresSet.has(numero);
                                return (
                                    <Box key={numero} sx={{
                                        aspectRatio: "1", display: "grid", placeItems: "center",
                                        borderRadius: { xs: 0.75, sm: 1.25 }, fontWeight: 800, fontSize: { xs: ".65rem", sm: ".85rem" },
                                        bgcolor: tire ? "#0284c7" : "#0f172a",
                                        color: tire ? "#fff" : "#64748b",
                                        border: tire ? "1px solid #38bdf8" : "1px solid rgba(255,255,255,.035)",
                                    }}>
                                        {numero}
                                    </Box>
                                );
                            })}
                        </Box>
                    </Box>
                </Fade>
            </Modal>
        </>
    );
});