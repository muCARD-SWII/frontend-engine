import { initialOf, seatColor } from '../../game/utils/turnQueue.js';
import { ROUND_STATUS_LABEL } from '../utils/sixSevenRules.js';
import './SixSevenScoreboard.css';

/** Panel lateral de SixSeven: marcador ordenado por puntos con el avance hacia la meta. */
export default function SixSevenScoreboard({ players, targetPoints, currentTurn, myId, finished }) {
  const ranked = [...players].sort((a, b) => b.score - a.score);

  return (
    <aside className="ss-scoreboard" aria-label="Marcador">
      <p className="ss-scoreboard__title">Marcador · meta {targetPoints}</p>
      <ol className="ss-scoreboard__list">
        {ranked.map((player) => {
          const current = !finished && player.status === 'ACTIVE' && player.playerId === currentTurn;
          const left = player.status === 'LEFT';
          const name = player.playerId === myId ? `${player.username} (tú)` : player.username;
          const status = left ? 'Abandonó' : current ? 'Jugando su turno' : ROUND_STATUS_LABEL[player.roundStatus] ?? '';
          const percent = Math.min(100, (player.score / targetPoints) * 100);
          return (
            <li
              key={player.playerId}
              className={`ss-scoreboard__item${current ? ' ss-scoreboard__item--current' : ''}${left ? ' ss-scoreboard__item--left' : ''}`}
            >
              <span className={`ss-scoreboard__avatar avatar--${seatColor(players, player.playerId)}`}>
                {initialOf(player.username)}
              </span>
              <span className="ss-scoreboard__text">
                <span className="ss-scoreboard__name">{name}</span>
                <span className="ss-scoreboard__status">
                  {status}
                  {player.roundStatus === 'STOOD' && !left && ` · +${player.roundPoints}`}
                </span>
                <span className="ss-scoreboard__meter" aria-hidden="true">
                  <span className="ss-scoreboard__meter-fill" style={{ width: `${percent}%` }} />
                </span>
              </span>
              <span className="ss-scoreboard__score">{player.score}</span>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
