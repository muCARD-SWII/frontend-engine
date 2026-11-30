import Stop99Card from './Stop99Card.jsx';
import { isPlayable, wouldEliminate } from '../utils/stop99Rules.js';
import './Stop99Hand.css';

/**
 * Mano del jugador. Si es su turno (canPlay), al pulsar una carta se juega.
 * Las cartas Stop99 se ven apagadas: nunca se pueden jugar.
 */
export default function Stop99Hand({ cards, total, canPlay, pendingCardId, onPlay, playerName }) {
  const busy = pendingCardId !== null;

  return (
    <section className="s99-hand" aria-label="Tu mano">
      {cards.length > 0 ? (
        <div className="s99-hand__cards">
          {cards.map((card) => (
            <Stop99Card
              key={card.cardId}
              card={card}
              onClick={onPlay}
              disabled={!canPlay || busy || !isPlayable(card)}
              danger={canPlay && wouldEliminate(card, total)}
              pending={card.cardId === pendingCardId}
            />
          ))}
        </div>
      ) : (
        <p className="s99-hand__empty">No tienes cartas.</p>
      )}
      <p className="s99-hand__name">{playerName}</p>
    </section>
  );
}
