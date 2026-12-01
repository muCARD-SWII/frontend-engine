import Button from '../../../components/Button/Button.jsx';
import SoloCard from './SoloCard.jsx';
import './SoloHand.css';

/**
 * Mano del jugador y acciones del turno.
 * - playableIds: cartas que se pueden jugar ahora (resaltadas); el resto se apaga en tu turno.
 * - actions: 'draw' (robar) o 'pass' (pasar tras robar).
 */
export default function SoloHand({
  cards,
  myTurn,
  playableIds,
  drawnCardId,
  pending,
  pendingCardId,
  actions,
  onPlay,
  onDraw,
  onPass,
  playerName,
}) {
  return (
    <section className="solo-hand" aria-label="Tu mano">
      <div className="solo-hand__cards">
        {cards.map((card) => {
          const playable = myTurn && playableIds.has(card.cardId);
          return (
            <SoloCard
              key={card.cardId}
              card={card}
              onClick={onPlay}
              disabled={!playable || pending}
              playable={playable && !pending}
              dimmed={myTurn && !playable}
              pending={card.cardId === pendingCardId}
              highlight={card.cardId === drawnCardId}
            />
          );
        })}
      </div>

      {actions === 'draw' && (
        <div className="solo-hand__actions">
          <Button variant="secondary" onClick={onDraw} disabled={pending}>
            Robar carta
          </Button>
        </div>
      )}

      {actions === 'pass' && (
        <div className="solo-hand__actions">
          <Button variant="secondary" onClick={onPass} disabled={pending}>
            Pasar turno
          </Button>
        </div>
      )}

      <p className="solo-hand__name">
        {playerName} · {cards.length} carta{cards.length === 1 ? '' : 's'}
      </p>
    </section>
  );
}
