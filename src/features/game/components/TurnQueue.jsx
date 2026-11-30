import { getTurnQueue, initialOf, seatColor } from '../utils/turnQueue.js';
import './TurnQueue.css';

/**
 * Panel "Próximos turnos": jugadores activos en el orden en que les toca jugar,
 * empezando por el del turno actual. Los eliminados y los que salieron van al final.
 * describe(player, position): texto bajo el nombre (position 0 = turno actual).
 */
export default function TurnQueue({ players, currentTurn, direction, myId, describe }) {
  const queue = getTurnQueue(players, currentTurn, direction);

  return (
    <aside className="turn-queue" aria-label="Próximos turnos">
      <p className="turn-queue__title">Próximos turnos</p>
      <ol className="turn-queue__list">
        {queue.map((player, position) => {
          const out = player.status !== 'ACTIVE';
          const current = !out && player.playerId === currentTurn;
          const name = player.playerId === myId ? `${player.username} (tú)` : player.username;
          return (
            <li
              key={player.playerId}
              className={`turn-queue__item${current ? ' turn-queue__item--current' : ''}${out ? ' turn-queue__item--out' : ''}`}
            >
              <span className={`turn-queue__avatar avatar--${seatColor(players, player.playerId)}`}>
                {initialOf(player.username)}
              </span>
              <span className="turn-queue__text">
                <span className="turn-queue__name">{name}</span>
                <span className="turn-queue__detail">{describe(player, position)}</span>
              </span>
              <span className="turn-queue__cards" title="Cartas en mano">
                {out ? '—' : player.handCount}
              </span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
