import { GAME_MODES } from '../../rooms/utils/gameModes.js';
import { formatPercent, percentValue } from '../utils/format.js';
import './ModeBreakdown.css';

/**
 * "Por modo de juego": victorias / partidas y % en cada modo, con barra de progreso.
 * selected: modo de la pestaña activa (los demás se atenúan) o null en "General".
 */
export default function ModeBreakdown({ porModo, selected }) {
  return (
    <section className="stats-box mode-breakdown" aria-labelledby="mode-breakdown-title">
      <h2 className="stats-box__title" id="mode-breakdown-title">
        Por modo de juego
      </h2>
      <ul className="mode-breakdown__list">
        {GAME_MODES.map((mode) => {
          const row = porModo.find((m) => m.modoJuego === mode.id) ?? { victorias: 0, partidasJugadas: 0 };
          const dimmed = selected && selected !== mode.id;
          return (
            <li key={mode.id} className={`mode-breakdown__item${dimmed ? ' mode-breakdown__item--dimmed' : ''}`}>
              <div className="mode-breakdown__row">
                <span className={`mode-breakdown__chip mode-breakdown__chip--${mode.color}`} aria-hidden="true" />
                <span className="mode-breakdown__name">{mode.label}</span>
                <span className="mode-breakdown__ratio" title="Victorias / partidas jugadas">
                  {row.victorias} / {row.partidasJugadas}
                </span>
                <span className="mode-breakdown__percent">{formatPercent(row.victorias, row.partidasJugadas)}</span>
              </div>
              <span className="mode-breakdown__bar" aria-hidden="true">
                <span
                  className={`mode-breakdown__fill mode-breakdown__fill--${mode.color}`}
                  style={{ width: `${percentValue(row.victorias, row.partidasJugadas)}%` }}
                />
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mode-breakdown__note">Victorias / partidas jugadas en cada modo.</p>
    </section>
  );
}
