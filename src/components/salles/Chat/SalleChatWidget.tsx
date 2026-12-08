import React, { useState, useRef, useEffect } from 'react';
import { Box, IconButton, Paper, TextField, Typography, Avatar, Fade, Badge, CircularProgress, Button } from '@mui/material';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useSalleChat } from '../../../hooks/useSalleChat';
import { Socket } from 'socket.io-client';

interface SalleChatWidgetProps {
    salleId: string;
    socketRef: React.RefObject<Socket | null>;
    currentUserId?: string;
}

const MONTANTS_PREDEFINIS = [200, 500, 1000];

export default function SalleChatWidget({ salleId, socketRef, currentUserId }: SalleChatWidgetProps) {
    const [chatOpen, setChatOpen] = useState(false);
    const [messageInput, setMessageInput] = useState('');
    const [unreadCount, setUnreadCount] = useState(0);
    const messagesEndRef = useRef<HTMLDivElement | null>(null);

    const [selectedUser, setSelectedUser] = useState<{ id: string; pseudo: string } | null>(null);
    const [transferPanelOpen, setTransferPanelOpen] = useState(false);
    const [montantTransfert, setMontantTransfert] = useState<number | ''>('');
    const [transferError, setTransferError] = useState('');
    const [transferLoading, setTransferLoading] = useState(false);
    const [transferSuccess, setTransferSuccess] = useState('');

    const { messages, loadingHistory, envoyerMessage } = useSalleChat(salleId, socketRef);

    const isInitialMount = useRef(true);
    useEffect(() => {
        if (loadingHistory) return;
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }
        if (!chatOpen && messages.length > 0) {
            setUnreadCount((prev) => prev + 1);
        }
    }, [messages.length, loadingHistory]);

    useEffect(() => {
        if (chatOpen) {
            setUnreadCount(0);
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [chatOpen]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!messageInput.trim()) return;

        envoyerMessage(messageInput, (ok) => {
            if (ok) setMessageInput('');
        });
    };

    const handleExecuteTransfer = () => {
        const montant = Number(montantTransfert);
        const socket = socketRef?.current;

        if (!socket || !selectedUser || !montant || montant <= 0) {
            setTransferError("Veuillez sélectionner ou entrer un montant valide.");
            return;
        }

        setTransferLoading(true);
        setTransferError('');
        setTransferSuccess('');

        socket.emit("chat:transfer", {
            destinataireId: selectedUser.id,
            montant,
            salleId
        }, (response: { ok: boolean; message?: string }) => {
            setTransferLoading(false);
            if (response?.ok) {
                setTransferSuccess(`Transfert de ${montant.toLocaleString('fr-FR')} Ar réussi !`);
                setTimeout(() => {
                    setTransferPanelOpen(false);
                    setTransferSuccess('');
                    setMontantTransfert('');
                    setSelectedUser(null);
                }, 1500);
            } else {
                setTransferError(response?.message || "Erreur lors du transfert.");
            }
        });
    };

    const formatTime = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return isNaN(date.getTime()) ? '' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const myId = String(currentUserId || '').trim();

    return (
        <Box sx={{ position: 'fixed', bottom: 24, right: 24, zIndex: 1400 }}>
            {!chatOpen && (
                <Badge badgeContent={unreadCount} color="error" overlap="circular">
                    <IconButton
                        onClick={() => setChatOpen(true)}
                        sx={{
                            width: 60, height: 60, bgcolor: '#3b82f6', color: 'white',
                            boxShadow: '0 10px 25px rgba(59, 130, 246, 0.5)',
                            '&:hover': { bgcolor: '#2563eb', transform: 'scale(1.05)' },
                            transition: 'all 0.2s ease-in-out'
                        }}
                    >
                        <ChatBubbleOutlineIcon fontSize="medium" />
                    </IconButton>
                </Badge>
            )}

            <Fade in={chatOpen}>
                <Paper
                    elevation={12}
                    sx={{
                        display: chatOpen ? 'flex' : 'none', flexDirection: 'column',
                        width: { xs: 'calc(100vw - 24px)', sm: 380 }, height: { xs: '480px', sm: 520 },
                        borderRadius: 4, overflow: 'hidden', position: 'absolute', bottom: 0, right: 0,
                        border: '1px solid #334155', bgcolor: '#1e293b', color: '#f8fafc',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
                    }}
                >
                    {/* En-tête */}
                    <Box sx={{ p: 2, bgcolor: '#0f172a', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ width: 36, height: 36, bgcolor: '#3b82f6', color: '#fff', fontSize: '0.85rem', fontWeight: 700 }}>T</Avatar>
                            <Box>
                                <Typography variant="subtitle2" sx={{ fontWeight: 700, lineHeight: 1.2, color: '#fff' }}>
                                    {transferPanelOpen ? `Transfert à ${selectedUser?.pseudo}` : 'Tchat de la Salle'}
                                </Typography>
                                <Typography variant="caption" sx={{ color: transferPanelOpen ? '#38bdf8' : '#4ade80' }}>
                                    {transferPanelOpen ? '● Mode transaction' : '● En direct'}
                                </Typography>
                            </Box>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            {transferPanelOpen && (
                                <IconButton size="small" onClick={() => setTransferPanelOpen(false)} sx={{ color: '#94a3b8', '&:hover': { color: '#fff' } }}>
                                    <ArrowBackIcon fontSize="small" />
                                </IconButton>
                            )}
                            <IconButton size="small" onClick={() => setChatOpen(false)} sx={{ color: '#94a3b8', '&:hover': { color: '#fff' } }}>
                                <CloseIcon fontSize="small" />
                            </IconButton>
                        </Box>
                    </Box>

                    {/* Contenu */}
                    {!transferPanelOpen ? (
                        <>
                            <Box sx={{ flexGrow: 1, p: 2, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1.5, bgcolor: '#0f172a', '&::-webkit-scrollbar': { width: '6px' }, '&::-webkit-scrollbar-thumb': { background: '#334155', borderRadius: '10px' } }}>
                                {loadingHistory ? (
                                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                                        <CircularProgress size={28} sx={{ color: '#3b82f6' }} />
                                    </Box>
                                ) : messages.length === 0 ? (
                                    <Box sx={{ textAlign: 'center', my: 'auto' }}>
                                        <Typography variant="caption" sx={{ color: '#64748b' }}>Aucun message pour l'instant. Soyez le premier à écrire !</Typography>
                                    </Box>
                                ) : (
                                    messages.map((msg: any) => {
                                        const expediteur = msg?.expediteur || {};
                                        const senderId = String(expediteur._id || expediteur.id || '').trim();
                                        const isMe = myId !== '' && senderId !== '' && senderId === myId;

                                        // VÉRIFICATION DE SÉCURITÉ : Seuls les messages authentifiés par le backend (isSystem: true) s'affichent en bulle centrée
                                        const isDonMessage = Boolean(msg.isSystem);

                                        if (isDonMessage) {
                                            return (
                                                <Box
                                                    key={msg._id || msg.id || Math.random()}
                                                    sx={{ display: 'flex', justifyContent: 'center', width: '100%', my: 1 }}
                                                >
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            color: '#94a3b8',
                                                            bgcolor: 'rgba(51, 65, 85, 0.4)',
                                                            px: 2,
                                                            py: 0.6,
                                                            borderRadius: '20px',
                                                            fontSize: '0.72rem',
                                                            textAlign: 'center',
                                                            border: '1px solid rgba(51, 65, 85, 0.6)',
                                                            maxWidth: '90%',
                                                            wordBreak: 'break-word',
                                                            boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                                                        }}
                                                    >
                                                        💸 {msg.texte}
                                                    </Typography>
                                                </Box>
                                            );
                                        }

                                        return (
                                            <Box key={msg._id || msg.id || Math.random()} sx={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', width: '100%' }}>
                                                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexDirection: isMe ? 'row-reverse' : 'row', maxWidth: '90%' }}>
                                                    {!isMe && (
                                                        <Avatar sx={{ width: 26, height: 26, fontSize: '0.7rem', bgcolor: '#334155', color: '#f8fafc' }}>
                                                            {expediteur?.pseudo?.charAt(0).toUpperCase() || 'J'}
                                                        </Avatar>
                                                    )}

                                                    <Paper
                                                        elevation={0}
                                                        sx={{
                                                            p: 1.5, px: 2,
                                                            borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                                                            bgcolor: isMe ? '#2563eb' : '#1e293b',
                                                            color: '#f8fafc',
                                                            border: isMe ? 'none' : '1px solid #334155',
                                                            boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                                                        }}
                                                    >
                                                        {!isMe && (
                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 0.3 }}>
                                                                <Typography variant="caption" sx={{ fontWeight: 700, color: '#60a5fa' }}>
                                                                    {expediteur?.pseudo || 'Joueur'}
                                                                </Typography>

                                                                {senderId && senderId !== myId && (
                                                                    <IconButton
                                                                        size="small"
                                                                        title={`Transférer à ${expediteur?.pseudo}`}
                                                                        onClick={() => {
                                                                            setSelectedUser({ id: senderId, pseudo: expediteur?.pseudo || 'Joueur' });
                                                                            setTransferPanelOpen(true);
                                                                        }}
                                                                        sx={{
                                                                            color: '#38bdf8',
                                                                            bgcolor: 'rgba(56, 189, 248, 0.1)',
                                                                            p: 0.4,
                                                                            borderRadius: '6px',
                                                                            '&:hover': { bgcolor: 'rgba(56, 189, 248, 0.2)' }
                                                                        }}
                                                                    >
                                                                        <SwapHorizIcon sx={{ fontSize: '14px' }} />
                                                                    </IconButton>
                                                                )}
                                                            </Box>
                                                        )}
                                                        <Typography variant="body2" sx={{ fontSize: '0.85rem', wordBreak: 'break-word', lineHeight: 1.4 }}>
                                                            {msg.texte}
                                                        </Typography>
                                                    </Paper>
                                                </Box>
                                                <Typography variant="caption" sx={{ fontSize: '0.65rem', color: '#64748b', mt: 0.4, px: 0.5 }}>
                                                    {formatTime(msg.createdAt)}
                                                </Typography>
                                            </Box>
                                        );
                                    })
                                )}
                                <div ref={messagesEndRef} />
                            </Box>

                            {/* Formulaire de saisie */}
                            <Box component="form" onSubmit={handleSend} sx={{ p: 1.5, bgcolor: '#0f172a', borderTop: '1px solid #334155', display: 'flex', alignItems: 'center', gap: 1 }}>
                                <TextField
                                    fullWidth size="small" placeholder="Votre message..."
                                    value={messageInput} onChange={(e) => setMessageInput(e.target.value)}
                                    sx={{
                                        input: { color: '#fff', fontSize: '0.9rem' },
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '20px', bgcolor: '#1e293b',
                                            '& fieldset': { borderColor: '#334155' },
                                            '&:hover fieldset': { borderColor: '#475569' },
                                            '&.Mui-focused fieldset': { borderColor: '#3b82f6' }
                                        }
                                    }}
                                />
                                <IconButton type="submit" sx={{ bgcolor: '#3b82f6', color: 'white', width: 40, height: 40, '&:hover': { bgcolor: '#2563eb' } }}>
                                    <SendIcon fontSize="small" />
                                </IconButton>
                            </Box>
                        </>
                    ) : (
                        /* Panneau de Transfert Intégré */
                        <Box sx={{ flexGrow: 1, p: 2.5, bgcolor: '#0f172a', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <Box>
                                <Typography variant="body2" sx={{ color: '#94a3b8', mb: 2, fontSize: '0.85rem' }}>
                                    Choisissez un montant rapide ou tapez une valeur personnalisée pour <strong style={{ color: '#38bdf8' }}>{selectedUser?.pseudo}</strong> :
                                </Typography>

                                <Box sx={{ display: 'flex', gap: 1.5, mb: 2.5 }}>
                                    {MONTANTS_PREDEFINIS.map((mnt) => (
                                        <Button
                                            key={mnt}
                                            variant={montantTransfert === mnt ? 'contained' : 'outlined'}
                                            onClick={() => { setMontantTransfert(mnt); setTransferError(''); }}
                                            sx={{
                                                flex: 1,
                                                borderRadius: '12px',
                                                textTransform: 'none',
                                                fontWeight: 700,
                                                fontSize: '0.85rem',
                                                borderColor: '#334155',
                                                bgcolor: montantTransfert === mnt ? '#3b82f6' : 'rgba(30, 41, 59, 0.7)',
                                                color: '#fff',
                                                '&:hover': {
                                                    bgcolor: montantTransfert === mnt ? '#2563eb' : 'rgba(51, 65, 85, 0.9)',
                                                    borderColor: '#475569'
                                                }
                                            }}
                                        >
                                            {mnt} Ar
                                        </Button>
                                    ))}
                                </Box>

                                <TextField
                                    fullWidth
                                    size="small"
                                    type="number"
                                    placeholder="Autre montant (Ar)..."
                                    value={montantTransfert}
                                    onChange={(e) => { setMontantTransfert(e.target.value === '' ? '' : Number(e.target.value)); setTransferError(''); }}
                                    sx={{
                                        input: { color: '#fff', fontSize: '0.9rem' },
                                        '& .MuiOutlinedInput-root': {
                                            borderRadius: '12px',
                                            bgcolor: '#1e293b',
                                            '& fieldset': { borderColor: '#334155' },
                                            '&:hover fieldset': { borderColor: '#475569' },
                                            '&.Mui-focused fieldset': { borderColor: '#3b82f6' }
                                        }
                                    }}
                                />

                                {transferError && (
                                    <Typography variant="caption" sx={{ color: '#ef4444', display: 'block', mt: 1.5, fontWeight: 600 }}>
                                        {transferError}
                                    </Typography>
                                )}

                                {transferSuccess && (
                                    <Typography variant="caption" sx={{ color: '#4ade80', display: 'block', mt: 1.5, fontWeight: 600 }}>
                                        {transferSuccess}
                                    </Typography>
                                )}
                            </Box>

                            <Box sx={{ display: 'flex', gap: 1.5, mt: 'auto' }}>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    onClick={() => setTransferPanelOpen(false)}
                                    sx={{ borderRadius: '12px', color: '#94a3b8', borderColor: '#334155', textTransform: 'none', '&:hover': { borderColor: '#475569', bgcolor: 'transparent' } }}
                                >
                                    Annuler
                                </Button>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    disabled={transferLoading || !montantTransfert}
                                    onClick={handleExecuteTransfer}
                                    sx={{ borderRadius: '12px', bgcolor: '#3b82f6', textTransform: 'none', fontWeight: 700, '&:hover': { bgcolor: '#2563eb' } }}
                                >
                                    {transferLoading ? <CircularProgress size={20} sx={{ color: '#fff' }} /> : "Envoyer"}
                                </Button>
                            </Box>
                        </Box>
                    )}
                </Paper>
            </Fade>
        </Box>
    );
}