import CardBack from '../../game/components/CardBack.jsx';
import SoloCard from './SoloCard.jsx';
import { colorInfo } from '../utils/soloRules.js';
import './SoloBoard.css';

/**
 * Mesa central de Solo: mazo de robo (se puede pulsar para robar) y pila de descarte
 * con la carta superior y el color actual (importante cuando arriba hay un comodín).
 */
export default function SoloBoard({ topCard, currentColor, canDraw, drawing, onDraw }) {
  const color = colorInfo(currentColor);

  return (
    <section className="solo-board" aria-label="Mesa">
      <div className="solo-board__slot">
        <button
          type="button"
          className={`solo-board__deck${canDraw ? ' solo-board__deck--active' : ''}`}
          onClick={onDraw}
          disabled={!canDraw || drawing}
          aria-label="Robar una carta del mazo"
        >
          <CardBack className="solo-board__deck-layer solo-board__deck-layer--3" />
          <CardBack className="solo-board__deck-layer solo-board__deck-layer--2" />
          <CardBack className="solo-board__deck-layer" />
        </button>
        <span className="solo-board__caption">{canDraw ? 'Pulsa para robar' : 'Mazo'}</span>
      </div>

      <div className="solo-board__slot">
        <SoloCard card={topCard} size="lg" className="solo-board__top" />
        <span className="solo-board__caption">Pila de descarte</span>
      </div>

      <div className="solo-board__color">
        <span className="solo-board__color-label">Color actual</span>
        <span className={`solo-board__color-chip solo-board__color-chip--${currentColor}`}>
          <span className="solo-board__color-dot" aria-hidden="true" />
          {color?.label ?? currentColor}
        </span>
      </div>
    </section>
  );
}
