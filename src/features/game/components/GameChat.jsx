import { useEffect, useRef, useState } from 'react';
import './GameChat.css';

const MAX_LENGTH = 500;

function formatTime(ts) {
  const date = new Date(ts);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Chat de la partida: botón flotante que abre un panel. Es común a todos los juegos,
 * por eso se monta desde GameScreen. Recibe los datos desde useGameSession.
 */
export default function GameChat({ session }) {
  const { chatMessages, sendChatMessage, myId, status } = session;
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [seenCount, setSeenCount] = useState(0);
  const listRef = useRef(null);

  const unread = open ? 0 : Math.max(0, chatMessages.length - seenCount);
  const connected = status === 'open';

  // Al abrir el panel, todo lo recibido queda visto
  useEffect(() => {
    if (open) setSeenCount(chatMessages.length);
  }, [open, chatMessages.length]);

  // Siempre mostrar el mensaje más reciente
  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [open, chatMessages.length]);

  const submit = (event) => {
    event.preventDefault();
    const clean = text.trim();
    if (!clean || !connected) return;
    if (sendChatMessage(clean)) setText('');
  };

  return (
    <div className="game-chat">
      {open && (
        <section className="game-chat__panel" aria-label="Chat de la partida">
          <header className="game-chat__header">
            <span>Chat</span>
            <button type="button" className="game-chat__close" onClick={() => setOpen(false)} aria-label="Cerrar chat">
              ×
            </button>
          </header>

          <ul className="game-chat__list" ref={listRef}>
            {chatMessages.length === 0 && <li className="game-chat__empty">Aún no hay mensajes.</li>}
            {chatMessages.map((m) => {
              const mine = m.from.playerId === myId;
              return (
                <li key={m.sequence} className={`game-chat__msg${mine ? ' game-chat__msg--me' : ''}`}>
                  <span className="game-chat__meta">
                    <strong>{mine ? 'Tú' : m.from.username}</strong> · {formatTime(m.ts)}
                  </span>
                  <span className="game-chat__text">{m.text}</span>
                </li>
              );
            })}
          </ul>

          <form className="game-chat__form" onSubmit={submit}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={MAX_LENGTH}
              placeholder={connected ? 'Escribe un mensaje…' : 'Sin conexión'}
              disabled={!connected}
              aria-label="Mensaje"
            />
            <button type="submit" disabled={!connected || text.trim().length === 0}>
              Enviar
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="game-chat__toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        Chat
        {unread > 0 && <span className="game-chat__badge">{unread}</span>}
      </button>
    </div>
  );
}