import { useEffect, useRef } from 'react';
import Button from '../../../components/Button/Button.jsx';
import { initialOf } from '../utils/turnQueue.js';
import './TargetPickerDialog.css';

/**
 * Ventana para elegir a un jugador como objetivo de una carta (p. ej. Freeze o Resta).
 * options: [{ playerId, name, color, detail, disabled, reason }]
 */
export default function TargetPickerDialog({ open, title, description, options, onPick, onCancel }) {
  const firstRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    firstRef.current?.focus();
    const handleKey = (event) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;
  const firstEnabled = options.findIndex((o) => !o.disabled);

  return (
    <div
      className="target-picker__overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="target-picker" role="dialog" aria-modal="true" aria-labelledby="target-picker-title">
        <h2 className="target-picker__title" id="target-picker-title">
          {title}
        </h2>
        {description && <p className="target-picker__description">{description}</p>}
        <ul className="target-picker__list">
          {options.map((option, i) => (
            <li key={option.playerId}>
              <button
                ref={i === firstEnabled ? firstRef : undefined}
                type="button"
                className="target-picker__option"
                onClick={() => onPick(option.playerId)}
                disabled={option.disabled}
              >
                <span className={`target-picker__avatar avatar--${option.color}`}>{initialOf(option.name)}</span>
                <span className="target-picker__text">
                  <span className="target-picker__name">{option.name}</span>
                  <span className="target-picker__detail">{option.disabled ? option.reason : option.detail}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}
