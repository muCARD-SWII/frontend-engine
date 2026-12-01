import { useCallback, useEffect, useRef, useState } from "react";
import { GAME_ENGINE_WS_URL } from "../../../config/env.js";
import { FINAL_CLOSE_CODES } from "../utils/gameErrors.js";

const MAX_RETRY_DELAY_MS = 10000;
const PENDING_TIMEOUT_MS = 8000;

const newCommandId = () =>
    globalThis.crypto?.randomUUID?.() ??
    `c-${Date.now()}-${Math.random().toString(16).slice(2)}`;

/**
 * Conexión WebSocket con una partida del Game Engine: ws://.../ws/games/{gameId}?token=...
 *
 * Mensajes del servidor:
 *  - view:  estado de la mesa + mano privada (se guarda el más reciente por `sequence`)
 *  - event: algo que pasó (onEvent)
 *  - error: jugada rechazada (onError); el estado no cambia
 *
 * status: 'connecting' | 'open' | 'reconnecting' | 'closed'
 * Si la conexión se corta se reintenta, salvo con los códigos finales (1000, 4401, 4403, 4404, 4409).
 */
export function useGameConnection({ gameId, token, onEvent, onError, onChat }) {
    const [view, setView] = useState(null);
    const [status, setStatus] = useState("connecting");
    const [closeCode, setCloseCode] = useState(null);
    // Motivo que manda el servidor (mensaje "error" sin commandId) justo antes de cerrar la conexión.
    const [closeReason, setCloseReason] = useState("");
    const [pendingCommandId, setPendingCommandId] = useState(null);

    const wsRef = useRef(null);
    const pendingRef = useRef(null);
    const handlersRef = useRef({ onEvent, onError, onChat });
    handlersRef.current = { onEvent, onError, onChat };

    const clearPending = useCallback(() => {
        pendingRef.current = null;
        setPendingCommandId(null);
    }, []);

    useEffect(() => {
        let disposed = false;
        let attempt = 0;
        let retryTimer = null;

        const connect = () => {
            const url = `${GAME_ENGINE_WS_URL}/ws/games/${encodeURIComponent(gameId)}?token=${encodeURIComponent(token ?? "")}`;
            const ws = new WebSocket(url);
            wsRef.current = ws;

            ws.onopen = () => {
                attempt = 0;
                setStatus("open");
            };

            ws.onmessage = (message) => {
                let msg;
                try {
                    msg = JSON.parse(message.data);
                } catch {
                    return;
                }
                if (msg.type === "view") {
                    setView((prev) =>
                        !prev || msg.sequence >= prev.sequence ? msg : prev,
                    );
                    if (
                        msg.ackCommandId &&
                        msg.ackCommandId === pendingRef.current
                    )
                        clearPending();
                } else if (msg.type === "event") {
                    handlersRef.current.onEvent?.(msg);
                } else if (msg.type === "chat") {
                    handlersRef.current.onChat?.(msg);
                } else if (msg.type === "error") {
                    if (!msg.commandId && msg.message)
                        setCloseReason(msg.message);
                    if (msg.commandId && msg.commandId === pendingRef.current)
                        clearPending();
                    handlersRef.current.onError?.(msg);
                }
            };

            ws.onclose = (event) => {
                if (wsRef.current === ws) wsRef.current = null;
                clearPending();
                if (disposed) return;
                if (FINAL_CLOSE_CODES[event.code]) {
                    setCloseCode(event.code);
                    setStatus("closed");
                    return;
                }
                setStatus("reconnecting");
                const delay = Math.min(1000 * 2 ** attempt, MAX_RETRY_DELAY_MS);
                attempt += 1;
                retryTimer = setTimeout(connect, delay);
            };
        };

        // Se conecta en el siguiente ciclo: en desarrollo, React (StrictMode) monta y desmonta el
        // componente una vez de más y así no se abre una conexión que se cerraría al instante
        // (los demás jugadores verían "se desconectó / volvió a la partida").
        retryTimer = setTimeout(connect, 0);
        return () => {
            disposed = true;
            clearTimeout(retryTimer);
            wsRef.current?.close(1000);
            wsRef.current = null;
        };
    }, [gameId, token, clearPending]);

    // Si el servidor no confirma la jugada a tiempo, se libera la mano.
    useEffect(() => {
        if (!pendingCommandId) return undefined;
        const timer = setTimeout(clearPending, PENDING_TIMEOUT_MS);
        return () => clearTimeout(timer);
    }, [pendingCommandId, clearPending]);

    /** Envía {"type":"chat", commandId, text}. Devuelve el commandId o null si no hay conexión. */
    const sendChat = useCallback((text) => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) return null;
        const commandId = newCommandId();
        ws.send(JSON.stringify({ type: "chat", commandId, text }));
        return commandId;
    }, []);

    /** Envía {"type":"command", commandId, action, payload}. Devuelve el commandId o null si no hay conexión. */
    const sendCommand = useCallback((action, payload) => {
        const ws = wsRef.current;
        if (!ws || ws.readyState !== WebSocket.OPEN) return null;
        const commandId = newCommandId();
        ws.send(JSON.stringify({ type: "command", commandId, action, ...(payload ? { payload } : {}) }));
        if (action !== "LEAVE_GAME") {
            pendingRef.current = commandId;
            setPendingCommandId(commandId);
        }
        return commandId;
    }, []);

    /** Abandona la partida (LEAVE_GAME). El servidor responde cerrando la conexión con 1000. */
    const leave = useCallback(
        () => sendCommand("LEAVE_GAME") !== null,
        [sendCommand],
    );

    return {
        view,
        status,
        closeCode,
        closeReason,
        pendingCommandId,
        sendCommand,
        sendChat,
        leave,
    };
}
