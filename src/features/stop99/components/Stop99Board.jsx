import CardBack from '../../game/components/CardBack.jsx';
import Stop99Card from './Stop99Card.jsx';
import { MAX_TOTAL } from '../utils/stop99Rules.js';
import './Stop99Board.css';

function totalTone(total) {
  if (total >= 90) return 'danger';
  if (total >= 70) return 'warning';
  return 'safe';
}

/** Mesa central: mazo, total de la pila (con barra hasta 99) y la última carta jugada. */
export default function Stop99Board({ total, lastPlayed }) {
  const tone = totalTone(total);
  const percent = Math.min(100, (total / MAX_TOTAL) * 100);

  return (
    <section className="s99-board" aria-label="Mesa">
      <div className="s99-board__slot">
        <div className="s99-board__deck" aria-hidden="true">
          <CardBack className="s99-board__deck-layer s99-board__deck-layer--3" />
          <CardBack className="s99-board__deck-layer s99-board__deck-layer--2" />
          <CardBack className="s99-board__deck-layer" />
        </div>
        <span className="s99-board__caption">Mazo</span>
      </div>

      <div className="s99-board__total">
        <span className="s99-board__total-label">Total de la pila</span>
        <span className="s99-board__total-value" aria-live="polite">
          <span className={`s99-board__total-number s99-board__total-number--${tone}`}>{total}</span>
          <span className="s99-board__total-max">/ {MAX_TOTAL}</span>
        </span>
        <span
          className="s99-board__meter"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={MAX_TOTAL}
          aria-valuenow={total}
          aria-label="Total de la pila"
        >
          <span className={`s99-board__meter-fill s99-board__meter-fill--${tone}`} style={{ width: `${percent}%` }} />
        </span>
      </div>

      <div className="s99-board__slot">
        {lastPlayed ? (
          <Stop99Card card={lastPlayed} className="s99-board__last" />
        ) : (
          <div className="s99-board__empty">Aún no hay jugadas</div>
        )}
        <span className="s99-board__caption">Última jugada</span>
      </div>
    </section>
  );
}
