import { useCallback, useEffect, useState } from 'react';
import GameScreen from '../../game/components/GameScreen.jsx';
import { useGameSession } from '../../game/hooks/useGameSession.js';
import Stop99Board from './Stop99Board.jsx';
import Stop99Hand from './Stop99Hand.jsx';
import { describeStop99Event } from '../utils/stop99Events.js';

/**
 * Mesa de Stop99 conectada al Game Engine por WebSocket.
 * Acciones: PLAY_CARD { cardId } en tu turno y LEAVE_GAME para abandonar.
 */
export default function Stop99Game({ gameId, user, onExit }) {
  const [lastPlayed, setLastPlayed] = useState(null);
  const [pendingCardId, setPendingCardId] = useState(null);

  const onGameEvent = useCallback((event) => {
    if (event.name === 'CARD_PLAYED') setLastPlayed(event.payload.card);
  }, []);
  const onGameError = useCallback(() => setPendingCardId(null), []);

  const session = useGameSession({ gameId, user, onExit, describeEvent: describeStop99Event, onGameEvent, onGameError });
  const { table, payload, mode, me, status, finished, pendingCommandId, nameOf, send } = session;

  useEffect(() => {
    if (!pendingCommandId) setPendingCardId(null);
  }, [pendingCommandId]);

  const myTurn = mode === 'IN_TURN';
  const cardsToPlay = table?.cardsToPlay ?? 1;

  const handlePlay = (card) => {
    if (!myTurn || pendingCardId) return;
    if (send('PLAY_CARD', { cardId: card.cardId })) setPendingCardId(card.cardId);
  };

  let banner = { tone: 'neutral', text: '' };
  if (table) {
    if (mode === 'ELIMINATED') banner = { tone: 'danger', text: 'Quedaste eliminado · puedes seguir viendo la partida' };
    else if (myTurn)
      banner = {
        tone: 'mine',
        text: cardsToPlay === 2 ? 'Tu turno · Bota 2: juega 2 cartas seguidas' : 'Tu turno · juega una carta',
      };
    else {
      const name = nameOf(table.currentTurn);
      banner = { tone: 'neutral', text: cardsToPlay === 2 ? `Turno de ${name} · debe jugar 2 cartas` : `Turno de ${name}` };
    }
  }

  return (
    <GameScreen
      session={session}
      modeLabel="Stop99"
      banner={banner}
      board={table && <Stop99Board total={table.total} lastPlayed={lastPlayed} />}
      hand={
        payload && (
          <Stop99Hand
            cards={payload.you.hand}
            total={table.total}
            canPlay={myTurn && status === 'open' && !finished}
            pendingCardId={pendingCardId}
            onPlay={handlePlay}
            playerName={me ? `${me.username} (tú)` : 'Tú'}
          />
        )
      }
      seatStatus={(player, isTurn) => {
        if (player.status === 'ELIMINATED') return 'Eliminado';
        if (player.status === 'LEFT') return 'Abandonó';
        if (isTurn) return cardsToPlay === 2 ? 'Jugando · 2 cartas' : 'Jugando';
        return 'Esperando';
      }}
      describeTurn={(player, position) => {
        if (position !== 0 || cardsToPlay !== 2 || player.status !== 'ACTIVE') return null;
        return `${player.playerId === session.myId ? 'Tu turno' : 'Su turno'} · juega 2`;
      }}
      winnerSubtitle="Fuiste el último jugador en pie."
      onExit={onExit}
    />
  );
}
