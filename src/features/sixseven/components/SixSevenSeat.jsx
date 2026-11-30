import SixSevenCard from './SixSevenCard.jsx';
import { initialOf } from '../../game/utils/turnQueue.js';
import { ROUND_STATUS_LABEL, turnScore } from '../utils/sixSevenRules.js';
import './SixSevenSeat.css';

/** Asiento de un rival en SixSeven: puntos, estado de la ronda y sus cartas (son públicas). */
export default function SixSevenSeat({ player, color, isTurn }) {
  const left = player.status === 'LEFT';
  const status = left ? 'Abandonó' : isTurn ? 'Jugando' : ROUND_STATUS_LABEL[player.roundStatus] ?? 'Esperando';
  const statusKey = left ? 'left' : isTurn ? 'turn' : (player.roundStatus ?? 'pending').toLowerCase();
  const inTurnScore = isTurn ? turnScore(player.cards) : null;

  return (
    <div className={`ss-seat${left ? ' ss-seat--left' : ''}${isTurn ? ' ss-seat--turn' : ''}`}>
      <div className="ss-seat__header">
        <span className={`ss-seat__avatar avatar--${color}`}>{initialOf(player.username)}</span>
        <span className="ss-seat__name">{player.username}</span>
        <span className="ss-seat__score">{player.score} pts</span>
      </div>
      <span className={`ss-seat__status ss-seat__status--${statusKey}`}>
        {status}
        {player.roundStatus === 'STOOD' && !isTurn && ` · +${player.roundPoints}`}
        {inTurnScore !== null && player.cards.length > 0 && ` · ${inTurnScore} pts en juego`}
      </span>
      {player.cards.length > 0 && (
        <div className="ss-seat__cards" aria-label={`Cartas de ${player.username}`}>
          {player.cards.map((card) => (
            <SixSevenCard key={card.cardId} card={card} size="sm" />
          ))}
        </div>
      )}
    </div>
  );
}
