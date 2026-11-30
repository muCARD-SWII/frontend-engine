import { cardAriaLabel } from '../utils/stop99Rules.js';
import './Stop99Card.css';

function ReverseIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 8h14l-3.5-3.5" />
      <path d="M20 16H6l3.5 3.5" />
    </svg>
  );
}

function StopSign() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
      <polygon points="11,2 25,2 34,11 34,25 25,34 11,34 2,25 2,11" fill="#8f2f3a" stroke="#c9505d" strokeWidth="2" />
      <text x="18" y="23" textAnchor="middle" fontFamily="Lilita One, sans-serif" fontSize="13" fill="#f2f3fb">99</text>
    </svg>
  );
}

function CardFace({ card }) {
  switch (card.type) {
    case 'NUMBER':
      return <span className="s99-card__big">{card.value}</span>;
    case 'SUBTRACT':
      return (
        <>
          <span className="s99-card__label">Resta</span>
          <span className="s99-card__big">−{card.value}</span>
        </>
      );
    case 'REVERSE':
      return (
        <>
          <ReverseIcon />
          <span className="s99-card__label">Reversa</span>
        </>
      );
    case 'DOUBLE_PLAY':
      return (
        <>
          <span className="s99-card__label">Bota</span>
          <span className="s99-card__big">2</span>
        </>
      );
    case 'STOP99':
      return (
        <>
          <StopSign />
          <span className="s99-card__label">Stop</span>
        </>
      );
    default:
      return null;
  }
}

/**
 * Carta de Stop99.
 * - Con onClick se dibuja como botón (mano del jugador).
 * - danger: jugarla dejaría el total por encima de 99.
 */
export default function Stop99Card({ card, onClick, disabled = false, danger = false, pending = false, className = '' }) {
  const classes = [
    's99-card',
    `s99-card--${card.type.toLowerCase().replace('_', '-')}`,
    danger ? 's99-card--danger' : '',
    pending ? 's99-card--pending' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (!onClick) {
    return (
      <div className={classes} role="img" aria-label={cardAriaLabel(card)}>
        <CardFace card={card} />
      </div>
    );
  }

  return (
    <button
      type="button"
      className={classes}
      onClick={() => onClick(card)}
      disabled={disabled}
      aria-label={`${cardAriaLabel(card)}${danger ? '. Te pasarías de 99' : ''}`}
      title={danger ? 'Si la juegas te pasas de 99 y quedas eliminado' : undefined}
    >
      <CardFace card={card} />
      {danger && <span className="s99-card__warning">Te pasas</span>}
    </button>
  );
}
