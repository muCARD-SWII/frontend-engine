import { formatPercent, percentValue, plural } from '../utils/format.js';
import './StatCards.css';

function FlameIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22c4 0 7-2.7 7-6.6 0-3.1-2-5.4-3.4-6.9-.3 1.8-1.2 3-2.4 3.6.4-3.3-1-6.4-3.7-8.1.1 3-1.4 4.9-2.9 6.6C5.2 12.2 5 13.7 5 15.4 5 19.3 8 22 12 22z" />
    </svg>
  );
}

/**
 * Cuatro tarjetas de resumen: partidas jugadas, victorias, % de victorias y racha actual.
 * data: { partidasJugadas, victorias, derrotas, rachaActual, mejorRacha }
 * playedDetail: texto bajo "Partidas jugadas" (p. ej. "En los tres modos")
 */
export default function StatCards({ data, playedDetail }) {
  const percent = percentValue(data.victorias, data.partidasJugadas);

  return (
    <section className="stat-cards" aria-label="Resumen">
      <div className="stat-card">
        <span className="stat-card__label">Partidas jugadas</span>
        <span className="stat-card__value">{data.partidasJugadas}</span>
        <span className="stat-card__detail">{playedDetail}</span>
      </div>

      <div className="stat-card">
        <span className="stat-card__label">Victorias</span>
        <span className="stat-card__value stat-card__value--wins">{data.victorias}</span>
        <span className="stat-card__detail">{plural(data.derrotas, 'derrota')} (incluye abandonos)</span>
      </div>

      <div className="stat-card">
        <span className="stat-card__label">% de victorias</span>
        <span className="stat-card__value">{formatPercent(data.victorias, data.partidasJugadas)}</span>
        <span
          className="stat-card__meter"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent)}
          aria-label="Porcentaje de victorias"
        >
          <span className="stat-card__meter-fill" style={{ width: `${percent}%` }} />
        </span>
      </div>

      <div className="stat-card stat-card--streak">
        <span className="stat-card__label">
          <FlameIcon />
          Racha actual
        </span>
        <span className="stat-card__value stat-card__value--streak">{data.rachaActual}</span>
        <span className="stat-card__detail">Mejor racha: {data.mejorRacha} · victorias seguidas</span>
      </div>
    </section>
  );
}
