import { useEffect, useRef } from 'react';
import Button from '../../../components/Button/Button.jsx';
import { SOLO_COLORS } from '../utils/soloRules.js';
import './ColorPickerDialog.css';

/** Ventana para elegir el color al jugar un comodín (Cambio de color o +4). */
export default function ColorPickerDialog({ open, cardName, onPick, onCancel }) {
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

  return (
    <div
      className="color-picker__overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="color-picker" role="dialog" aria-modal="true" aria-labelledby="color-picker-title">
        <h2 className="color-picker__title" id="color-picker-title">
          Elige el nuevo color
        </h2>
        <p className="color-picker__subtitle">Vas a jugar {cardName}.</p>
        <div className="color-picker__grid">
          {SOLO_COLORS.map((color, i) => (
            <button
              key={color.id}
              ref={i === 0 ? firstRef : undefined}
              type="button"
              className={`color-picker__option color-picker__option--${color.id}`}
              onClick={() => onPick(color.id)}
            >
              {color.label}
            </button>
          ))}
        </div>
        <Button variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}
