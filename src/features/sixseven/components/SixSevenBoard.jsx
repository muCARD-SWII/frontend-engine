import CardBack from '../../game/components/CardBack.jsx';
import './SixSevenBoard.css';

/**
 * Centro de la mesa de SixSeven: mazo (con las cartas que quedan; se pulsa para robar),
 * ronda, meta de puntos y lo que lleva en juego el jugador del turno.
 */
export default function SixSevenBoard({ deckCount, round, targetPoints, turnText, canDraw, drawing, onDraw }) {
  return (
    <section className="ss-board" aria-label="Mesa">
      <div className="ss-board__slot">
        <button
          type="button"
          className={`ss-board__deck${canDraw ? ' ss-board__deck--active' : ''}`}
          onClick={onDraw}
          disabled={!canDraw || drawing}
          aria-label="Robar una carta del mazo"
        >
          <CardBack className="ss-board__deck-layer ss-board__deck-layer--3" />
          <CardBack className="ss-board__deck-layer ss-board__deck-layer--2" />
          <CardBack className="ss-board__deck-layer" />
        </button>
        <span className="ss-board__caption">
          {canDraw ? 'Pulsa para robar' : 'Mazo'} · {deckCount} cartas
        </span>
      </div>

      <div className="ss-board__info">
        <span className="ss-board__label">Ronda</span>
        <span className="ss-board__round">{round}</span>
        <span className="ss-board__target">Gana quien llegue a {targetPoints} puntos</span>
        {turnText && <span className="ss-board__turn">{turnText}</span>}
      </div>
    </section>
  );
}
