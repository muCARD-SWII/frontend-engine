import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import GameScreen from '../../game/components/GameScreen.jsx';
import { useGameSession } from '../../game/hooks/useGameSession.js';
import SoloBoard from './SoloBoard.jsx';
import SoloHand from './SoloHand.jsx';
import SoloCallButton from './SoloCallButton.jsx';
import ColorPickerDialog from './ColorPickerDialog.jsx';
import { cardLabel, isPlayable, isWild } from '../utils/soloRules.js';
import { describeSoloEvent, SOLO_ERROR_MESSAGES } from '../utils/soloEvents.js';

const DRAW_GROUP_MS = 250;

/**
 * Mesa de Solo conectada al Game Engine por WebSocket.
 * Modos del jugador: IN_TURN (jugar o robar), DRAWN (jugar la robada o pasar),
 * Acciones: PLAY_CARD { cardId, chosenColor? }, DRAW_CARD, PASS_TURN, CALL_SOLO y LEAVE_GAME.
 */
export default function SoloGame({ gameId, user, onExit }) {
  const [pendingCardId, setPendingCardId] = useState(null);
  const [pendingAction, setPendingAction] = useState(null);
  const [drawnCardId, setDrawnCardId] = useState(null);
  const [wildCard, setWildCard] = useState(null);
  const handBeforeDraw = useRef(null);

  // ---- Los robos llegan como varios CARD_DRAWN seguidos (+2, +4, penalización): se agrupan en un aviso
  const drawBuffer = useRef(new Map());
  const drawTimer = useRef(null);
  const sessionRef = useRef(null);

  const flushDraws = useCallback(() => {
    const s = sessionRef.current;
    drawBuffer.current.forEach((count, playerId) => {
      const cards = `${count} carta${count === 1 ? '' : 's'}`;
      if (playerId === s.myId) s.push(`Robaste ${cards}.`, count > 1 ? 'danger' : 'info');
      else s.push(`${s.nameOf(playerId)} robó ${cards}.`, 'info');
    });
    drawBuffer.current.clear();
  }, []);

  useEffect(() => () => clearTimeout(drawTimer.current), []);

  const onGameEvent = useCallback(
    (event) => {
      if (event.name !== 'CARD_DRAWN') return;
      const id = event.payload.playerId;
      drawBuffer.current.set(id, (drawBuffer.current.get(id) ?? 0) + 1);
      clearTimeout(drawTimer.current);
      drawTimer.current = setTimeout(flushDraws, DRAW_GROUP_MS);
    },
    [flushDraws],
  );

  const onGameError = useCallback(() => {
    setPendingCardId(null);
    setPendingAction(null);
  }, []);

  const session = useGameSession({
    gameId,
    user,
    onExit,
    describeEvent: describeSoloEvent,
    onGameEvent,
    onGameError,
    errorMessages: SOLO_ERROR_MESSAGES,
  });
  sessionRef.current = session;
  const { table, payload, mode, me, status, finished, pendingCommandId, nameOf, send } = session;

  useEffect(() => {
    if (!pendingCommandId) {
      setPendingCardId(null);
      setPendingAction(null);
    }
  }, [pendingCommandId]);

  const hand = useMemo(() => payload?.you.hand ?? [], [payload]);

  // Identifica la carta robada comparando la mano antes y después de DRAW_CARD
  useEffect(() => {
    if (mode !== 'DRAWN') {
      if (mode) setDrawnCardId(null);
      return;
    }
    if (handBeforeDraw.current) {
      const newCard = hand.find((c) => !handBeforeDraw.current.has(c.cardId));
      if (newCard) setDrawnCardId(newCard.cardId);
      handBeforeDraw.current = null;
    }
  }, [mode, hand]);

  const live = status === 'open' && !finished;
  const myTurn = live && (mode === 'IN_TURN' || mode === 'DRAWN');

  const soloExposed = table?.soloExposed ?? null;
  const iAmExposed = Boolean(soloExposed) && soloExposed === session.myId;
  const canPrecall = myTurn && hand.length === 2 && !table?.soloPrecalled && !soloExposed;
  const canCatch = live && mode !== 'LEFT' && Boolean(soloExposed) && !iAmExposed;
  const showSolo = canPrecall || (live && iAmExposed) || canCatch;
  const soloLabel = canCatch ? `¡SOLO! a ${nameOf(soloExposed)}` : '¡SOLO!';

  const playableIds = useMemo(() => {
    if (!table || !live) return new Set();
    if (mode === 'IN_TURN') {
      return new Set(hand.filter((c) => isPlayable(c, table.topCard, table.currentColor)).map((c) => c.cardId));
    }
    if (mode === 'DRAWN') {
      // Si se recargó la página no se sabe cuál fue la robada: el servidor lo valida.
      const candidates = drawnCardId ? hand.filter((c) => c.cardId === drawnCardId) : hand;
      return new Set(candidates.filter((c) => isPlayable(c, table.topCard, table.currentColor)).map((c) => c.cardId));
    }
    return new Set();
  }, [table, live, mode, hand, drawnCardId]);

  const pending = pendingAction !== null;

  // ---------- Acciones ----------
  const playCard = (card, chosenColor) => {
    const data = chosenColor ? { cardId: card.cardId, chosenColor } : { cardId: card.cardId };
    if (send('PLAY_CARD', data)) {
      setPendingAction('play');
      setPendingCardId(card.cardId);
    }
  };

  const handlePlay = (card) => {
    if (pending || !playableIds.has(card.cardId)) return;
    if (isWild(card)) setWildCard(card);
    else playCard(card);
  };

  const handleDraw = () => {
    if (pending || mode !== 'IN_TURN') return;
    handBeforeDraw.current = new Set(hand.map((c) => c.cardId));
    if (send('DRAW_CARD')) setPendingAction('draw');
  };

  const handlePass = () => {
    if (!pending && send('PASS_TURN')) setPendingAction('pass');
  };

  const handleSolo = () => {
    if (!pending && send('CALL_SOLO')) setPendingAction('solo');
  };

  // ---------- Textos ----------
  let banner = { tone: 'neutral', text: '' };
  let actions = null;
  if (table) {
    if (mode === 'IN_TURN') {
      actions = 'draw';
      banner = playableIds.size
        ? { tone: 'mine', text: 'Tu turno · juega una carta que coincida o roba del mazo' }
        : { tone: 'mine', text: 'Tu turno · no tienes jugada: roba una carta' };
      if (canPrecall) banner.text += ' · si vas a quedarte con 1 carta, canta ¡SOLO! antes de jugar';
    } else if (mode === 'DRAWN') {
      actions = 'pass';
      banner = { tone: 'mine', text: 'Robaste una carta que puedes jugar: juégala o pasa el turno' };
    } else {
      banner = { tone: 'neutral', text: `Turno de ${nameOf(table.currentTurn)}` };
    }
  }
  if (!myTurn) actions = null;
  if (table && live && iAmExposed) {
    banner = { tone: 'mine', text: '¡Te queda 1 carta! Canta ¡SOLO! antes de que te pillen' };
  }

  return (
    <>
      <GameScreen
        session={session}
        modeLabel="Solo"
        banner={banner}
        board={
          table && (
            <SoloBoard
              topCard={table.topCard}
              currentColor={table.currentColor}
              canDraw={myTurn && mode === 'IN_TURN'}
              drawing={pending}
              onDraw={handleDraw}
            />
          )
        }
        hand={
          payload && (
            <SoloHand
              cards={hand}
              myTurn={myTurn && (mode === 'IN_TURN' || mode === 'DRAWN')}
              playableIds={playableIds}
              drawnCardId={mode === 'DRAWN' ? drawnCardId : null}
              pending={pending}
              pendingCardId={pendingCardId}
              actions={actions}
              onPlay={handlePlay}
              onDraw={handleDraw}
              onPass={handlePass}
              playerName={me ? `${me.username} (tú)` : 'Tú'}
            />
          )
        }
        seatStatus={(player, isTurn) => {
          if (player.status === 'LEFT') return 'Abandonó';
          const base = isTurn ? 'Jugando' : 'Esperando';
          return player.handCount === 1 ? `${base} · ¡1 carta!` : base;
        }}
        winnerSubtitle="Te quedaste sin cartas antes que nadie."
        onExit={onExit}
      />

      <ColorPickerDialog
        open={Boolean(wildCard)}
        cardName={wildCard ? cardLabel(wildCard) : ''}
        onPick={(color) => {
          const card = wildCard;
          setWildCard(null);
          playCard(card, color);
        }}
        onCancel={() => setWildCard(null)}
      />

      <SoloCallButton
        visible={showSolo}
        label={soloLabel}
        urgent={canCatch || iAmExposed}
        disabled={pending}
        onClick={handleSolo}
      />
    </>
  );
}
