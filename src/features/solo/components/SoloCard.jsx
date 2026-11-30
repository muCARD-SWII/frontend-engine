import { cardAriaLabel } from '../utils/soloRules.js';
import './SoloCard.css';

function SkipIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M6.5 17.5l11-11" />
    </svg>
  );
}

function ReverseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true">
      <path d="M5 9h12l-3-3" />
      <path d="M19 15H7l3 3" />
    </svg>
  );
}

/** Símbolo de la carta (centro y esquina). */
function Symbol({ card, corner = false }) {
  switch (card.type) {
    case 'NUMBER':
      return <>{card.value}</>;
    case 'SKIP':
      return <SkipIcon />;
    case 'REVERSE':
      return <ReverseIcon />;
    case 'DRAW_TWO':
      return <>+2</>;
    case 'WILD_DRAW_FOUR':
      return <>+4</>;
    case 'WILD':
      return corner ? <span className="solo-card__mini-wheel" /> : null;
    default:
      return null;
  }
}

/**
 * Carta de Solo.
 * - Con onClick se dibuja como botón (mano del jugador).
 * - playable: se puede jugar ahora (se resalta); dimmed: no se puede jugar en este turno.
 * - size: 'md' (mano) | 'lg' (pila de descarte).
 */
export default function SoloCard({
  card,
  size = 'md',
  onClick,
  disabled = false,
  playable = false,
  dimmed = false,
  pending = false,
  highlight = false,
  className = '',
}) {
  const wild = card.type === 'WILD' || card.type === 'WILD_DRAW_FOUR';
  const classes = [
    'solo-card',
    `solo-card--${size}`,
    wild ? 'solo-card--wild' : `solo-card--${card.color}`,
    playable ? 'solo-card--playable' : '',
    dimmed ? 'solo-card--dimmed' : '',
    pending ? 'solo-card--pending' : '',
    highlight ? 'solo-card--highlight' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const face = (
    <>
      <span className="solo-card__corner">
        <Symbol card={card} corner />
      </span>
      <span className={`solo-card__oval${wild ? ' solo-card__oval--wheel' : ''}`}>
        <span className="solo-card__symbol">
          <Symbol card={card} />
        </span>
      </span>
      {highlight && <span className="solo-card__tag">Robada</span>}
    </>
  );

  if (!onClick) {
    return (
      <div className={classes} role="img" aria-label={cardAriaLabel(card)}>
        {face}
      </div>
    );
  }

  return (
    <button type="button" className={classes} onClick={() => onClick(card)} disabled={disabled} aria-label={cardAriaLabel(card)}>
      {face}
    </button>
  );
}
