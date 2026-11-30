import { MinusIcon, PlusIcon } from '../../../components/Icons/Icons.jsx';
import './PlayerCountStepper.css';

/** Selector numérico con botones − y +, limitado entre min y max. */
export default function PlayerCountStepper({ value, min, max, onChange, hint, disabled }) {
  return (
    <div className="stepper-row">
      <div className="stepper" role="group" aria-label="Número de jugadores">
        <button
          type="button"
          className="stepper__button"
          onClick={() => onChange(value - 1)}
          disabled={disabled || value <= min}
          aria-label="Quitar un jugador"
        >
          <MinusIcon />
        </button>
        <output className="stepper__value" aria-live="polite">
          {value}
        </output>
        <button
          type="button"
          className="stepper__button"
          onClick={() => onChange(value + 1)}
          disabled={disabled || value >= max}
          aria-label="Añadir un jugador"
        >
          <PlusIcon />
        </button>
      </div>
      {hint && <p className="stepper-row__hint">{hint}</p>}
    </div>
  );
}