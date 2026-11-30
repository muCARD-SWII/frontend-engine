import { useEffect, useRef } from 'react';
import Button from '../../../components/Button/Button.jsx';
import './GameOverDialog.css';

/**
 * Fin de la partida. ranking: [{ playerId, name, position }] (puede venir vacío si
 * el jugador se reconectó después del evento GAME_OVER).
 */
export default function GameOverDialog({ open, title, subtitle, ranking = [], onExit }) {
  const buttonRef = useRef(null);

  useEffect(() => {
    if (open) buttonRef.current?.focus();
  }, [open]);

  if (!open) return null;

  return (
    <div className="game-over__overlay">
      <div className="game-over" role="dialog" aria-modal="true" aria-labelledby="game-over-title">
        <h2 className="game-over__title" id="game-over-title">
          {title}
        </h2>
        {subtitle && <p className="game-over__subtitle">{subtitle}</p>}
        {ranking.length > 0 && (
          <ol className="game-over__ranking">
            {ranking.map((row) => (
              <li key={row.playerId} className={row.position === 1 ? 'game-over__row game-over__row--winner' : 'game-over__row'}>
                <span className="game-over__position">{row.position}°</span>
                <span className="game-over__name">{row.name}</span>
                {row.detail && <span className="game-over__detail">{row.detail}</span>}
              </li>
            ))}
          </ol>
        )}
        <Button ref={buttonRef} variant="primary" onClick={onExit}>
          Volver al inicio
        </Button>
      </div>
    </div>
  );
}
