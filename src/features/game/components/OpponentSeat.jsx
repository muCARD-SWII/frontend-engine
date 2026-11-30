import CardBack from './CardBack.jsx';
import { initialOf } from '../utils/turnQueue.js';
import './OpponentSeat.css';

const MAX_VISIBLE_BACKS = 4;

/** Asiento de un rival: avatar, nombre, cartas en mano y estado. */
export default function OpponentSeat({ player, color, isTurn, statusText }) {
  const out = player.status !== 'ACTIVE';
  const backs = out ? 0 : Math.min(player.handCount, MAX_VISIBLE_BACKS);
  const cardsText = `${player.handCount} carta${player.handCount === 1 ? '' : 's'}`;

  return (
    <div className={`opponent-seat${out ? ' opponent-seat--out' : ''}${isTurn ? ' opponent-seat--turn' : ''}`}>
      <div className="opponent-seat__header">
        <span className={`opponent-seat__avatar avatar--${color}`}>{initialOf(player.username)}</span>
        <span className="opponent-seat__name">{player.username}</span>
        <span className="opponent-seat__count">{cardsText}</span>
      </div>
      <p className={`opponent-seat__status${out ? ' opponent-seat__status--out' : ''}`}>{statusText}</p>
      {backs > 0 && (
        <div className="opponent-seat__hand" aria-label={cardsText}>
          {Array.from({ length: backs }, (_, i) => (
            <CardBack key={i} size="sm" />
          ))}
        </div>
      )}
    </div>
  );
}
