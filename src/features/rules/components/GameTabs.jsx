import { GAME_MODES } from '../../rooms/utils/gameModes.js';
import './GameTabs.css';

/** Pestañas Solo / SixSeven / Stop99 con el color de cada juego. */
export default function GameTabs({ value, onChange }) {
  return (
    <div className="game-tabs" role="tablist" aria-label="Elige un juego">
      {GAME_MODES.map((mode) => {
        const selected = mode.id === value;
        return (
          <button
            key={mode.id}
            type="button"
            role="tab"
            aria-selected={selected}
            className={`game-tabs__tab${selected ? ' game-tabs__tab--selected' : ''}`}
            onClick={() => onChange(mode.id)}
          >
            <span className={`game-tabs__chip game-tabs__chip--${mode.color}`} aria-hidden="true" />
            {mode.label}
          </button>
        );
      })}
    </div>
  );
}
