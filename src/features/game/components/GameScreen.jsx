import Button from '../../../components/Button/Button.jsx';
import ConfirmDialog from '../../../components/ConfirmDialog/ConfirmDialog.jsx';
import GameTopBar from './GameTopBar.jsx';
import TurnBanner from './TurnBanner.jsx';
import OpponentSeat from './OpponentSeat.jsx';
import TurnQueue from './TurnQueue.jsx';
import GameToasts from './GameToasts.jsx';
import GameOverDialog from './GameOverDialog.jsx';
import { FINAL_CLOSE_CODES } from '../utils/gameErrors.js';
import { seatColor } from '../utils/turnQueue.js';
import './GameScreen.css';
import GameChat from './GameChat.jsx';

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

function defaultSeatStatus(player, isTurn) {
  if (player.status === 'ELIMINATED') return 'Eliminado';
  if (player.status === 'LEFT') return 'Abandonó';
  return isTurn ? 'Jugando' : 'Esperando';
}

/**
 * Estructura común de una mesa de juego: barra superior, aviso de turno, rivales, mesa central,
 * mano, panel de próximos turnos, avisos, confirmación de abandono y fin de partida.
 *
 * session: resultado de useGameSession
 * banner: { tone, text } · board / hand: contenido propio del juego
 * seatStatus(player, isTurn) y describeTurn(player, position): textos opcionales del juego
 * renderSeat(player, { isTurn, color }): asiento propio del juego (por defecto OpponentSeat)
 * side: panel lateral propio del juego (por defecto "Próximos turnos")
 * rankingDetail(playerId): texto extra en el resultado final (p. ej. los puntos)
 * winnerSubtitle: texto bajo "¡Ganaste!"
 */
export default function GameScreen({
  session,
  modeLabel,
  banner,
  board,
  hand,
  seatStatus = defaultSeatStatus,
  describeTurn,
  renderSeat,
  side,
  rankingDetail,
  winnerSubtitle,
  onExit,
}) {
  const { status, closeCode, closeReason, leaving, table, players, myId, mode, finished, gameOver, nameOf } = session;
  const amOut = mode === 'ELIMINATED' || mode === 'LEFT';

  // ---------- Conexión cerrada o todavía sin datos ----------
  if (status === 'closed' && !leaving) {
    return (
      <div className="game-screen">
        <GameTopBar modeLabel={modeLabel} />
        <div className="game-screen__message">
          <h1>No se pudo abrir la partida</h1>
          <p>{FINAL_CLOSE_CODES[closeCode] ?? 'La conexión con la partida se cerró.'}</p>
          {closeReason && <p className="game-screen__detail">Detalle del servidor: {closeReason}</p>}
          <Button variant="primary" onClick={onExit}>
            Volver al inicio
          </Button>
        </div>
      </div>
    );
  }

  if (!table) {
    return (
      <div className="game-screen">
        <GameTopBar modeLabel={modeLabel} actionLabel="Salir" onAction={onExit} />
        <div className="game-screen__message">
          <TurnBanner tone="warning">
            {status === 'reconnecting' ? 'No se pudo conectar. Reintentando…' : 'Conectando con la partida…'}
          </TurnBanner>
        </div>
      </div>
    );
  }

  // ---------- Mesa ----------
  let shownBanner = banner;
  if (status === 'reconnecting') shownBanner = { tone: 'warning', text: 'Se perdió la conexión. Reconectando…' };
  else if (finished) shownBanner = { tone: 'neutral', text: 'La partida terminó' };

  // Rivales en orden de turno empezando por el que va después de ti
  const myIndex = players.findIndex((p) => p.playerId === myId);
  const opponents = players
    .map((_, k) => players[(myIndex + 1 + k) % players.length])
    .filter((p) => p.playerId !== myId);
  const areas = SEAT_AREAS[opponents.length] ?? [];

  const describeQueue = (player, position) => {
    if (player.status === 'ELIMINATED') return 'Eliminado';
    if (player.status === 'LEFT') return 'Abandonó';
    if (finished) return gameOver?.winnerId === player.playerId ? 'Ganador' : 'Terminó';
    const custom = describeTurn?.(player, position);
    if (custom) return custom;
    if (position === 0) return player.playerId === myId ? 'Tu turno' : 'Su turno';
    return position === 1 ? 'Siguiente' : 'Después';
  };

  const iWon = gameOver?.winnerId === myId;
  const ranking = (gameOver?.results ?? []).map((r) => ({
    ...r,
    name: r.playerId === myId ? `${nameOf(r.playerId)} (tú)` : nameOf(r.playerId),
    detail: rankingDetail?.(r.playerId),
  }));

  return (
    <div className="game-screen">
      <GameTopBar
        modeLabel={modeLabel}
        summary={summaryText(players)}
        actionLabel={amOut || finished ? 'Salir de la partida' : 'Abandonar partida'}
        onAction={finished ? onExit : session.openLeave}
      />

      <div className="game-screen__body">
        <main className="game-screen__table">
          <div className="game-screen__banner">
            <TurnBanner tone={shownBanner.tone}>{shownBanner.text}</TurnBanner>
          </div>

          {opponents.map((player, i) => {
            const isTurn = !finished && player.status === 'ACTIVE' && player.playerId === table.currentTurn;
            const color = seatColor(players, player.playerId);
            return (
              <div key={player.playerId} className={`game-screen__seat game-screen__seat--${areas[i] ?? 'top'}`}>
                {renderSeat ? (
                  renderSeat(player, { isTurn, color })
                ) : (
                  <OpponentSeat player={player} color={color} isTurn={isTurn} statusText={seatStatus(player, isTurn)} />
                )}
              </div>
            );
          })}

          <div className="game-screen__board">{board}</div>
          <div className="game-screen__hand">{hand}</div>
        </main>

        <div className="game-screen__side">
          {side ?? (
            <TurnQueue
              players={players}
              currentTurn={finished ? null : table.currentTurn}
              direction={table.direction ?? 1}
              myId={myId}
              describe={describeQueue}
            />
          )}
        </div>
      </div>

      <GameToasts toasts={session.toasts} onDismiss={session.dismiss} />
      <GameChat session={session} />

      <ConfirmDialog
        open={session.confirmLeave}
        title={amOut ? '¿Salir de la partida?' : '¿Abandonar la partida?'}
        message={
          amOut
            ? 'Volverás al inicio. La partida seguirá sin ti.'
            : 'Si abandonas, quedas fuera de la partida y cuenta como derrota.'
        }
        confirmLabel={amOut ? 'Salir' : 'Abandonar'}
        cancelLabel="Seguir jugando"
        onConfirm={session.confirmLeaving}
        onCancel={session.cancelLeave}
      />

      <GameOverDialog
        open={finished}
        title={gameOver ? (iWon ? '¡Ganaste!' : `Ganó ${nameOf(gameOver.winnerId)}`) : 'La partida terminó'}
        subtitle={iWon ? winnerSubtitle : 'Resultado final de la partida.'}
        ranking={ranking}
        onExit={onExit}
      />
    </div>
  );
}
