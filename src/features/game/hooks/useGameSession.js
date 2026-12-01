import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGameConnection } from "./useGameConnection.js";
import { useToasts } from "./useToasts.js";
import { buildGameToken } from "../utils/gameToken.js";
import { getGameErrorMessage } from "../utils/gameErrors.js";

// Errores que el servidor envía al conectar (luego cierra la conexión): se muestran en pantalla, no como aviso.
const CONNECTION_ERRORS = new Set([
    "UNAUTHENTICATED",
    "NOT_IN_GAME",
    "ROOM_NOT_FOUND",
]);
const MAX_CHAT_MESSAGES = 200;

/**
 * Estado común de una partida: conexión, avisos, fin de partida y abandono.
 * Cada juego aporta:
 *  - describeEvent(event, { nameOf, myId }) → { text, tone } | null   (avisos)
 *  - onGameEvent(event) / onGameError(error)                           (efectos propios del juego)
 * errorMessages: mensajes propios para códigos de error del juego.
 */
export function useGameSession({
    gameId,
    user,
    onExit,
    describeEvent,
    onGameEvent,
    onGameError,
    errorMessages,
}) {
    const token = useMemo(() => buildGameToken(user), [user]);
    const { toasts, push, dismiss } = useToasts();
    const [gameOver, setGameOver] = useState(null);
    const [leaving, setLeaving] = useState(false);
    const [confirmLeave, setConfirmLeave] = useState(false);
    const [chatMessages, setChatMessages] = useState([]);
    const playersRef = useRef([]);
    const myId = user.userId;

    const handlersRef = useRef({
        describeEvent,
        onGameEvent,
        onGameError,
        errorMessages,
    });
    handlersRef.current = {
        describeEvent,
        onGameEvent,
        onGameError,
        errorMessages,
    };

    const nameOf = useCallback(
        (playerId) =>
            playersRef.current.find((p) => p.playerId === playerId)?.username ??
            "Un jugador",
        [],
    );

    const handleEvent = useCallback(
        (event) => {
            if (event.name === "GAME_OVER") setGameOver(event.payload);
            handlersRef.current.onGameEvent?.(event);
            const toast = handlersRef.current.describeEvent?.(event, {
                nameOf,
                myId,
            });
            if (toast) push(toast.text, toast.tone);
        },
        [nameOf, myId, push],
    );

    const handleError = useCallback(
        (error) => {
            handlersRef.current.onGameError?.(error);
            if (CONNECTION_ERRORS.has(error.code)) return;
            push(
                handlersRef.current.errorMessages?.[error.code] ??
                    getGameErrorMessage(error.code),
                "danger",
            );
        },
        [push],
    );

    const handleChat = useCallback((msg) => {
        setChatMessages((prev) => {
            // Sin duplicados: el mismo mensaje puede llegar dos veces tras una reconexión
            if (prev.some((m) => m.sequence === msg.sequence)) return prev;
            return [...prev, msg]
                .sort((a, b) => a.sequence - b.sequence)
                .slice(-MAX_CHAT_MESSAGES);
        });
    }, []);

    const connection = useGameConnection({
        gameId,
        token,
        onEvent: handleEvent,
        onError: handleError,
        onChat: handleChat,
    });
    const { view, status, sendCommand, leave, sendChat } = connection;

    /** Envía un mensaje de chat; si no hay conexión avisa y devuelve null. */
    const sendChatMessage = useCallback(
        (text) => {
            const id = sendChat(text);
            if (!id)
                push(
                    "Sin conexión con la partida. Espera a que se reconecte.",
                    "danger",
                );
            return id;
        },
        [sendChat, push],
    );

    // Tras LEAVE_GAME el servidor cierra la conexión con 1000: se vuelve al inicio.
    useEffect(() => {
        if (leaving && status === "closed") onExit();
    }, [leaving, status, onExit]);

    const payload = view?.payload ?? null;
    const table = payload?.table ?? null;
    const players = table?.players ?? [];
    playersRef.current = players;
    const mode = payload?.mode ?? null;

    /** Envía una jugada; si no hay conexión avisa y devuelve null. */
    const send = useCallback(
        (action, data) => {
            const id = sendCommand(action, data);
            if (!id)
                push(
                    "Sin conexión con la partida. Espera a que se reconecte.",
                    "danger",
                );
            return id;
        },
        [sendCommand, push],
    );

    const confirmLeaving = useCallback(() => {
        setConfirmLeave(false);
        if (status === "open" && leave()) setLeaving(true);
        else onExit();
    }, [status, leave, onExit]);

    return {
        ...connection,
        myId,
        payload,
        table,
        players,
        mode,
        me: players.find((p) => p.playerId === myId) ?? null,
        finished: mode === "FINISHED" || Boolean(gameOver),
        gameOver,
        leaving,
        nameOf,
        send,
        chatMessages,
        sendChatMessage,
        toasts,
        push,
        dismiss,
        confirmLeave,
        openLeave: () => setConfirmLeave(true),
        cancelLeave: () => setConfirmLeave(false),
        confirmLeaving,
    };
}
