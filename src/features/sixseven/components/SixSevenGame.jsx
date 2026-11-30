import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import GameScreen from '../../game/components/GameScreen.jsx';
import TargetPickerDialog from '../../game/components/TargetPickerDialog.jsx';
import { useGameSession } from '../../game/hooks/useGameSession.js';
import { seatColor } from '../../game/utils/turnQueue.js';
import SixSevenBoard from './SixSevenBoard.jsx';
import SixSevenHand from './SixSevenHand.jsx';
import SixSevenSeat from './SixSevenSeat.jsx';
import SixSevenScoreboard from './SixSevenScoreboard.jsx';
import { turnScore } from '../utils/sixSevenRules.js';
import { describeSixSevenEvent, SIXSEVEN_ERROR_MESSAGES } from '../utils/sixSevenEvents.js';

const NOT_ELIGIBLE_FOR_FREEZE = {
  STOOD: 'Ya jugó su turno en esta ronda',
  FROZEN: 'Ya está congelado',
  BUSTED: 'Ya perdió esta ronda',
};

/**
 * Mesa de SixSeven conectada al Game Engine por WebSocket.
 * Cada jugador tiene un turno por ronda: roba cartas (DRAW_CARD) hasta plantarse (STAND),
 * puede congelar a otro (USE_FREEZE) o usar Resta (USE_MINUS, termina el turno).
 * Modos: IN_TURN, WAITING, FROZEN, STOOD, BUSTED, LEFT, FINISHED.
 */
export default function SixSevenGame({ gameId, user, onExit }) {
  const [pendingAction, setPendingAction] = useState(null);
  const [picker, setPicker] = useState(null); // 'freeze' | 'minus' | null
  const [freshCardId, setFreshCardId] = useState(null);
  const previousHand = useRef(null);

  const onGameError = useCallback(() => setPendingAction(null), []);

  const session = useGameSession({
    gameId,
    user,
    onExit,
    describeEvent: describeSixSevenEvent,
    onGameError,
    errorMessages: SIXSEVEN_ERROR_MESSAGES,
  });
  const { table, payload, players, mode, me, myId, status, finished, pendingCommandId, nameOf, send } = session;

  useEffect(() => {
    if (!pendingCommandId) setPendingAction(null);
  }, [pendingCommandId]);

  const hand = useMemo(() => payload?.you.hand ?? [], [payload]);

  // Marca la carta recién robada (la que no estaba en la vista anterior)
  useEffect(() => {
    const ids = new Set(hand.map((c) => c.cardId));
    if (previousHand.current) {
      const added = hand.filter((c) => !previousHand.current.has(c.cardId));
      setFreshCardId(added.length ? added[added.length - 1].cardId : null);
    }
    previousHand.current = ids;
  }, [hand]);

  const myTurn = status === 'open' && !finished && mode === 'IN_TURN';
  const pending = pendingAction !== null;
  const score = turnScore(hand);

  const act = (action, data, name) => {
    if (!pending && send(action, data)) setPendingAction(name);
  };

  // ---------- Objetivos de Freeze y Resta ----------
  const active = players.filter((p) => p.status === 'ACTIVE');
  const freezeOptions = active
    .filter((p) => p.playerId !== myId)
    .map((p) => ({
      playerId: p.playerId,
      name: p.username,
      color: seatColor(players, p.playerId),
      detail: 'Pierde su turno en esta ronda',
      disabled: p.roundStatus !== 'PENDING',
      reason: NOT_ELIGIBLE_FOR_FREEZE[p.roundStatus] ?? 'No se puede congelar',
    }));
  const minusOptions = active.map((p) => ({
    playerId: p.playerId,
    name: p.playerId === myId ? `${p.username} (tú)` : p.username,
    color: seatColor(players, p.playerId),
    detail:
      p.playerId === myId
        ? `Te restarías ${score} puntos a ti mismo (no te conviene)`
        : `Tiene ${p.score} pts → quedaría con ${Math.max(0, p.score - score)}`,
    disabled: false,
  }));

  // ---------- Textos ----------
  let banner = { tone: 'neutral', text: '' };
  if (table) {
    if (mode === 'IN_TURN')
      banner = {
        tone: 'mine',
        text: hand.length ? 'Tu turno · roba otra carta o plántate' : 'Tu turno · roba tu primera carta',
      };
    else if (mode === 'FROZEN') banner = { tone: 'danger', text: 'Estás congelado: pierdes tu turno en esta ronda' };
    else if (mode === 'BUSTED') banner = { tone: 'danger', text: 'Sacaste una repetida: 0 puntos en esta ronda' };
    else if (mode === 'STOOD') banner = { tone: 'neutral', text: `Te plantaste · Turno de ${nameOf(table.currentTurn)}` };
    else banner = { tone: 'neutral', text: `Turno de ${nameOf(table.currentTurn)}` };
  }

  const current = players.find((p) => p.playerId === table?.currentTurn);
  const turnText =
    current && !finished
      ? `${current.playerId === myId ? 'Tú llevas' : `${current.username} lleva`} ${turnScore(current.cards)} pts en juego`
      : null;

  return (
    <>
      <GameScreen
        session={session}
        modeLabel="SixSeven"
        banner={banner}
        board={
          table && (
            <SixSevenBoard
              deckCount={table.deckCount}
              round={table.round}
              targetPoints={table.targetPoints}
              turnText={turnText}
              canDraw={myTurn}
              drawing={pending}
              onDraw={() => act('DRAW_CARD', undefined, 'draw')}
            />
          )
        }
        hand={
          payload && (
            <SixSevenHand
              cards={hand}
              freshCardId={freshCardId}
              myTurn={myTurn}
              pending={pending}
              canFreeze={freezeOptions.some((o) => !o.disabled)}
              roundStatus={me?.roundStatus}
              roundPoints={me?.roundPoints ?? 0}
              onDraw={() => act('DRAW_CARD', undefined, 'draw')}
              onStand={() => act('STAND', undefined, 'stand')}
              onFreeze={() => setPicker('freeze')}
              onMinus={() => setPicker('minus')}
              playerName={me ? `${me.username} (tú) · ${me.score} pts` : 'Tú'}
            />
          )
        }
        renderSeat={(player, { isTurn, color }) => <SixSevenSeat player={player} color={color} isTurn={isTurn} />}
        side={
          table && (
            <SixSevenScoreboard
              players={players}
              targetPoints={table.targetPoints}
              currentTurn={table.currentTurn}
              myId={myId}
              finished={finished}
            />
          )
        }
        rankingDetail={(playerId) => {
          const p = players.find((x) => x.playerId === playerId);
          return p ? `${p.score} pts` : null;
        }}
        winnerSubtitle={table ? `Llegaste primero a ${table.targetPoints} puntos.` : undefined}
        onExit={onExit}
      />

      <TargetPickerDialog
        open={picker === 'freeze'}
        title="¿A quién congelas?"
        description="Solo puedes congelar a quien aún no ha jugado su turno en esta ronda. Tu turno sigue después."
        options={freezeOptions}
        onPick={(target) => {
          setPicker(null);
          act('USE_FREEZE', { targetPlayerId: target }, 'freeze');
        }}
        onCancel={() => setPicker(null)}
      />

      <TargetPickerDialog
        open={picker === 'minus'}
        title="¿A quién le restas?"
        description={`No sumas puntos: le restas ${score} puntos al jugador que elijas y termina tu turno.`}
        options={minusOptions}
        onPick={(target) => {
          setPicker(null);
          act('USE_MINUS', { targetPlayerId: target }, 'minus');
        }}
        onCancel={() => setPicker(null)}
      />
    </>
  );
}
