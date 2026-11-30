import { GAME_MODES } from '../utils/gameModes.js';
import './ModeSelector.css';

/** Tres tarjetas para elegir el modo de juego; la seleccionada se resalta en amarillo. */
export default function ModeSelector({ value, onChange, disabled }) {
  return (
    <div className="mode-selector" role="radiogroup" aria-label="Modo de juego">
      {GAME_MODES.map((mode) => {
        const selected = mode.id === value;
        return (
          <button
            key={mode.id}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`mode-card${selected ? ' mode-card--selected' : ''}`}
            onClick={() => onChange(mode.id)}
            disabled={disabled}
          >
            <span className={`mode-card__chip mode-card__chip--${mode.color}`} aria-hidden="true" />
            <span className="mode-card__title">{mode.label}</span>
            <span className="mode-card__description">{mode.description}</span>
          </button>
        );
      })}
    </div>
  );
}