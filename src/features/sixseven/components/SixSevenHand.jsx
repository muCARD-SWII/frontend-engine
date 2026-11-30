import Button from '../../../components/Button/Button.jsx';
import SixSevenCard from './SixSevenCard.jsx';
import { hasCard, scoreBreakdown, turnScore, uniqueNumbers, UNIQUE_TO_WIN } from '../utils/sixSevenRules.js';
import './SixSevenHand.css';

/**
 * Tus cartas de la ronda y las acciones del turno: robar, plantarse, Freeze y Resta.
 * Muestra el puntaje que sumarías si te plantas ahora (calculado igual que el servidor).
 */
export default function SixSevenHand({
  cards,
  freshCardId,
  myTurn,
  pending,
  canFreeze,
  roundStatus,
  roundPoints,
  onDraw,
  onStand,
  onFreeze,
  onMinus,
  playerName,
}) {
  const score = turnScore(cards);
  const uniques = uniqueNumbers(cards);
  const hasMinus = hasCard(cards, 'MINUS');
  const hasFreeze = hasCard(cards, 'FREEZE');
  const hasSecondChance = hasCard(cards, 'SECOND_CHANCE');

  return (
    <section className="ss-hand" aria-label="Tus cartas">
      {cards.length > 0 ? (
        <div className="ss-hand__cards">
          {cards.map((card) => (
            <SixSevenCard key={card.cardId} card={card} fresh={card.cardId === freshCardId} />
          ))}
        </div>
      ) : (
        <p className="ss-hand__empty">
          {myTurn ? 'Aún no has robado cartas en esta ronda.' : 'No tienes cartas en esta ronda.'}
        </p>
      )}

      {cards.length > 0 && (
        <div className="ss-hand__summary">
          <span className="ss-hand__score">
            {myTurn ? 'Si te plantas sumas' : 'Puntos de tus cartas'}: <strong>{score}</strong>
            {score > 0 && <span className="ss-hand__breakdown"> = {scoreBreakdown(cards)}</span>}
          </span>
          <span className="ss-hand__chips">
            <span className="ss-hand__chip">
              Números distintos: {uniques.length}/{UNIQUE_TO_WIN}
            </span>
            {hasSecondChance && <span className="ss-hand__chip ss-hand__chip--safe">Te protege una Second Chance</span>}
          </span>
        </div>
      )}

      {myTurn ? (
        <div className="ss-hand__actions">
          <Button variant="primary" onClick={onDraw} disabled={pending}>
            Robar carta
          </Button>
          <Button variant="secondary" onClick={onStand} disabled={pending}>
            Plantarse ({score} pts)
          </Button>
          {hasFreeze && (
            <Button variant="secondary" onClick={onFreeze} disabled={pending || !canFreeze}>
              Usar Freeze
            </Button>
          )}
          {hasMinus && (
            <Button variant="secondary" onClick={onMinus} disabled={pending}>
              Usar Resta ({score} pts)
            </Button>
          )}
        </div>
      ) : (
        roundStatus === 'STOOD' && <p className="ss-hand__result">Sumaste {roundPoints} puntos en esta ronda.</p>
      )}

      <p className="ss-hand__name">{playerName}</p>
    </section>
  );
}
