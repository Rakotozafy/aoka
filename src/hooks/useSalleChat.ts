import { useEffect, useState, useCallback } from "react";
import { Socket } from "socket.io-client";

export interface ChatMessage {
    _id?: string;
    id?: string;
    salleId: string;
    expediteur: {
        _id?: string;
        id?: string;
        pseudo: string;
        avatar: string | null;
    };
    texte: string;
    createdAt?: string;
}

export function useSalleChat(salleId?: string, socketRef?: React.RefObject<Socket | null>) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [loadingHistory, setLoadingHistory] = useState(true); // Commencer à true

    useEffect(() => {
        const socket = socketRef?.current;
        if (!socket || !salleId) {
            setLoadingHistory(false);
            return;
        }

        setLoadingHistory(true);

        // 1. Charger l'historique
        socket.emit("chat:history", { salleId }, (response: { ok: boolean; messages: ChatMessage[] }) => {
            if (response?.ok && Array.isArray(response.messages)) {
                setMessages(response.messages);
            }
            setLoadingHistory(false); // Fin du chargement initial
        });

        // 2. Écouter les nouveaux messages en direct
        const onChatMessage = (payload: ChatMessage) => {
            if (String(payload?.salleId) !== String(salleId)) return;

            setMessages((prev) => {
                const msgId = payload._id || payload.id;
                if (msgId && prev.some((m) => (m._id || m.id) === msgId)) return prev;
                return [...prev, payload];
            });
        };

        socket.on("chat:message", onChatMessage);

        return () => {
            socket.off("chat:message", onChatMessage);
        };
    }, [salleId, socketRef]);

    const envoyerMessage = useCallback((texte: string, callback?: (ok: boolean) => void) => {
        const socket = socketRef?.current;
        if (!socket || !salleId || !texte.trim()) {
            callback?.(false);
            return;
        }

        socket.emit(
            "chat:send",
            { salleId, message: texte },
            (response: { ok: boolean }) => {
                callback?.(response?.ok ?? false);
            }
        );
    }, [salleId, socketRef]);

    return {
        messages,
        loadingHistory,
        envoyerMessage,
    };
}