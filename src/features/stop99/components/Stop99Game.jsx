import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Button from '../../../components/Button/Button.jsx';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog.jsx';
import GameTopBar from '../../game/components/GameTopBar.jsx';
import TurnBanner from '../../game/components/TurnBanner.jsx';
import OpponentSeat from '../../game/components/OpponentSeat.jsx';
import TurnQueue from '../../game/components/TurnQueue.jsx';
import GameToasts from '../../game/components/GameToasts.jsx';
import GameOverDialog from '../../game/components/GameOverDialog.jsx';
import { useGameConnection } from '../../game/hooks/useGameConnection.js';
import { useToasts } from '../../game/hooks/useToasts.js';
import { buildGameToken } from '../../game/utils/gameToken.js';
import { FINAL_CLOSE_CODES, getGameErrorMessage } from '../../game/utils/gameErrors.js';
import { seatColor } from '../../game/utils/turnQueue.js';
import Stop99Board from './Stop99Board.jsx';
import Stop99Hand from './Stop99Hand.jsx';
import { describeStop99Event } from '../utils/stop99Events.js';
import './Stop99Game.css';

// Errores que el servidor envía al conectar (luego cierra la conexión): se muestran en pantalla, no como aviso.
const CONNECTION_ERRORS = new Set(['UNAUTHENTICATED', 'NOT_IN_GAME', 'ROOM_NOT_FOUND']);

/** Posición de los rivales alrededor de la mesa según cuántos son (en orden de turno después de ti). */
const SEAT_AREAS = { 1: ['top'], 2: ['left', 'right'], 3: ['left', 'top', 'right'] };

function summaryText(players) {
  const eliminated = players.filter((p) => p.status === 'ELIMINATED').length;
  const left = players.filter((p) => p.status === 'LEFT').length;
  const parts = [`${players.length} jugadores`];
  if (eliminated) parts.push(`${eliminated} eliminado${eliminated > 1 ? 's' : ''}`);
  if (left) parts.push(`${left} abandon${left > 1 ? 'aron' : 'ó'}`);
  return parts.join(' · ');
}

function seatStatus(player, isTurn, cardsToPlay) {
  if (player.status === 'ELIMINATED') return 'Eliminado';
  if (player.status === 'LEFT') return 'Abandonó';
  if (isTurn) return cardsToPlay === 2 ? 'Jugando · 2 cartas' : 'Jugando';
  return 'Esperando';
}

/**
 * Mesa de Stop99 conectada al Game Engine por WebSocket.
 * Acciones: PLAY_CARD { cardId } en tu turno y LEAVE_GAME para abandonar.
 */
export default function Stop99Game({ gameId, user, onExit }) {
  const token = useMemo(() => buildGameToken(user), [user]);
  const { toasts, push, dismiss } = useToasts();
  const [lastPlayed, setLastPlayed] = useState(null);
  const [gameOver, setGameOver] = useState(null);
  const [pendingCardId, setPendingCardId] = useState(null);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const playersRef = useRef([]);
  const myId = user.userId;

  const nameOf = useCallback(
    (playerId) => playersRef.current.find((p) => p.playerId === playerId)?.username ?? 'Un jugador',
    [],
  );

  const handleEvent = useCallback(
    (event) => {
      if (event.name === 'CARD_PLAYED') setLastPlayed(event.payload.card);
      if (event.name === 'GAME_OVER') setGameOver(event.payload);
      const toast = describeStop99Event(event, { nameOf, myId });
      if (toast) push(toast.text, toast.tone);
    },
    [nameOf, myId, push],
  );

  const handleError = useCallback(
    (error) => {
      setPendingCardId(null);
      if (!CONNECTION_ERRORS.has(error.code)) push(getGameErrorMessage(error.code), 'danger');
    },
    [push],
  );

  const { view, status, closeCode, pendingCommandId, sendCommand, leave } = useGameConnection({
    gameId,
    token,
    onEvent: handleEvent,
    onError: handleError,
  });

  useEffect(() => {
    if (!pendingCommandId) setPendingCardId(null);
  }, [pendingCommandId]);

  // Tras LEAVE_GAME el servidor cierra la conexión con 1000: se vuelve al inicio.
  useEffect(() => {
    if (leaving && status === 'closed') onExit();
  }, [leaving, status, onExit]);

  const payload = view?.payload;
  const table = payload?.table;
  const players = table?.players ?? [];
  playersRef.current = players;

  const me = players.find((p) => p.playerId === myId);
  const mode = payload?.mode;
  const myTurn = mode === 'IN_TURN';
  const finished = mode === 'FINISHED' || Boolean(gameOver);
  const amOut = mode === 'ELIMINATED' || mode === 'LEFT';

  const handlePlay = (card) => {
    if (!myTurn || pendingCardId) return;
    if (sendCommand('PLAY_CARD', { cardId: card.cardId })) setPendingCardId(card.cardId);
    else push('Sin conexión con la partida. Espera a que se reconecte.', 'danger');
  };

  const handleConfirmLeave = () => {
    setConfirmLeave(false);
    if (status === 'open' && leave()) setLeaving(true);
    else onExit();
  };

  // ---------- Pantallas de conexión ----------
  if (status === 'closed' && !leaving) {
    return (
      <div className="s99-game">
        <GameTopBar modeLabel="Stop99" />
        <div className="s99-game__message">
          <h1>No se pudo abrir la partida</h1>
          <p>{FINAL_CLOSE_CODES[closeCode] ?? 'La conexión con la partida se cerró.'}</p>
          <Button variant="primary" onClick={onExit}>
            Volver al inicio
          </Button>
        </div>
      </div>
    );
  }

  if (!table) {
    return (
      <div className="s99-game">
        <GameTopBar modeLabel="Stop99" actionLabel="Salir" onAction={onExit} />
        <div className="s99-game__message">
          <TurnBanner tone="warning">
            {status === 'reconnecting' ? 'No se pudo conectar. Reintentando…' : 'Conectando con la partida…'}
          </TurnBanner>
        </div>
      </div>
    );
  }

  // ---------- Textos de la mesa ----------
  const cardsToPlay = table.cardsToPlay;
  const currentName = nameOf(table.currentTurn);
  let banner;
  if (status === 'reconnecting') banner = { tone: 'warning', text: 'Se perdió la conexión. Reconectando…' };
  else if (finished) banner = { tone: 'neutral', text: 'La partida terminó' };
  else if (mode === 'ELIMINATED') banner = { tone: 'danger', text: 'Quedaste eliminado · puedes seguir viendo la partida' };
  else if (myTurn)
    banner = {
      tone: 'mine',
      text: cardsToPlay === 2 ? 'Tu turno · Bota 2: juega 2 cartas seguidas' : 'Tu turno · juega una carta',
    };
  else banner = { tone: 'neutral', text: cardsToPlay === 2 ? `Turno de ${currentName} · debe jugar 2 cartas` : `Turno de ${currentName}` };

  // Rivales en orden de turno empezando por el que va después de ti
  const myIndex = players.findIndex((p) => p.playerId === myId);
  const opponents = players.length
    ? players.map((_, k) => players[(myIndex + 1 + k) % players.length]).filter((p) => p.playerId !== myId)
    : [];
  const areas = SEAT_AREAS[opponents.length] ?? [];

  const describeQueue = (player, position) => {
    if (player.status === 'ELIMINATED') return 'Eliminado';
    if (player.status === 'LEFT') return 'Abandonó';
    if (finished) return gameOver?.winnerId === player.playerId ? 'Ganador' : 'Terminó';
    if (position === 0) {
      const base = player.playerId === myId ? 'Tu turno' : 'Su turno';
      return cardsToPlay === 2 ? `${base} · juega 2` : base;
    }
    return position === 1 ? 'Siguiente' : 'Después';
  };

  const winnerName = gameOver ? nameOf(gameOver.winnerId) : null;
  const ranking = (gameOver?.results ?? []).map((r) => ({
    ...r,
    name: r.playerId === myId ? `${nameOf(r.playerId)} (tú)` : nameOf(r.playerId),
  }));

  return (
    <div className="s99-game">
      <GameTopBar
        modeLabel="Stop99"
        summary={summaryText(players)}
        actionLabel={amOut || finished ? 'Salir de la partida' : 'Abandonar partida'}
        onAction={finished ? onExit : () => setConfirmLeave(true)}
      />

      <div className="s99-game__body">
        <main className="s99-game__table">
          <div className="s99-game__banner">
            <TurnBanner tone={banner.tone}>{banner.text}</TurnBanner>
          </div>

          {opponents.map((player, i) => {
            const isTurn = player.status === 'ACTIVE' && player.playerId === table.currentTurn;
            return (
              <div key={player.playerId} className={`s99-game__seat s99-game__seat--${areas[i] ?? 'top'}`}>
                <OpponentSeat
                  player={player}
                  color={seatColor(players, player.playerId)}
                  isTurn={isTurn}
                  statusText={seatStatus(player, isTurn, cardsToPlay)}
                />
              </div>
            );
          })}

          <div className="s99-game__board">
            <Stop99Board total={table.total} lastPlayed={lastPlayed} />
          </div>

          <div className="s99-game__hand">
            <Stop99Hand
              cards={payload.you.hand}
              total={table.total}
              canPlay={myTurn && status === 'open'}
              pendingCardId={pendingCardId}
              onPlay={handlePlay}
              playerName={me ? `${me.username} (tú)` : 'Tú'}
            />
          </div>
        </main>

        <div className="s99-game__side">
          <TurnQueue
            players={players}
            currentTurn={finished ? null : table.currentTurn}
            direction={table.direction}
            myId={myId}
            describe={describeQueue}
          />
        </div>
      </div>

      <GameToasts toasts={toasts} onDismiss={dismiss} />

      <ConfirmDialog
        open={confirmLeave}
        title={amOut ? '¿Salir de la partida?' : '¿Abandonar la partida?'}
        message={
          amOut
            ? 'Volverás al inicio. La partida seguirá sin ti.'
            : 'Si abandonas, quedas fuera de la partida y cuenta como derrota.'
        }
        confirmLabel={amOut ? 'Salir' : 'Abandonar'}
        cancelLabel="Seguir jugando"
        onConfirm={handleConfirmLeave}
        onCancel={() => setConfirmLeave(false)}
      />

      <GameOverDialog
        open={finished}
        title={gameOver ? (gameOver.winnerId === myId ? '¡Ganaste!' : `Ganó ${winnerName}`) : 'La partida terminó'}
        subtitle={gameOver?.winnerId === myId ? 'Fuiste el último jugador en pie.' : 'Resultado final de la partida.'}
        ranking={ranking}
        onExit={onExit}
      />
    </div>
  );
}
