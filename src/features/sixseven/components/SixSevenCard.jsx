import './SixSevenCard.css';

function Snowflake() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 2v20M4.9 7l14.2 10M4.9 17L19.1 7" />
      <path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5" />
    </svg>
  );
}

function Heart() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 21s-7.5-4.6-9.5-9.2C1 8.4 3 5 6.5 5c2 0 3.5 1.2 5.5 3.3C14 6.2 15.5 5 17.5 5 21 5 23 8.4 21.5 11.8 19.5 16.4 12 21 12 21z" />
    </svg>
  );
}

const ARIA = {
  NUMBER: (c) => `Número ${c.value}`,
  SECOND_CHANCE: () => 'Second Chance: te salva de una carta repetida',
  FREEZE: () => 'Freeze: congela a otro jugador',
  MINUS: () => 'Resta: resta tu puntaje a otro jugador',
  PLUS_N: (c) => `Más ${c.value}`,
  TIMES_N: (c) => `Por ${c.value}`,
};

function Face({ card }) {
  switch (card.type) {
    case 'NUMBER':
      return <span className="ss-card__big">{card.value}</span>;
    case 'PLUS_N':
      return <span className="ss-card__big">+{card.value}</span>;
    case 'TIMES_N':
      return <span className="ss-card__big">×{card.value}</span>;
    case 'MINUS':
      return (
        <>
          <span className="ss-card__big">−</span>
          <span className="ss-card__label">Resta</span>
        </>
      );
    case 'FREEZE':
      return (
        <>
          <span className="ss-card__icon">
            <Snowflake />
          </span>
          <span className="ss-card__label">Freeze</span>
        </>
      );
    case 'SECOND_CHANCE':
      return (
        <>
          <span className="ss-card__icon">
            <Heart />
          </span>
          <span className="ss-card__label">2.ª chance</span>
        </>
      );
    default:
      return null;
  }
}

/** Carta de SixSeven. size: 'md' (tu mano) | 'sm' (cartas visibles de los rivales). */
export default function SixSevenCard({ card, size = 'md', fresh = false }) {
  return (
    <div
      className={`ss-card ss-card--${size} ss-card--${card.type.toLowerCase().replace('_', '-')}${fresh ? ' ss-card--fresh' : ''}`}
      role="img"
      aria-label={ARIA[card.type]?.(card) ?? 'Carta'}
      title={ARIA[card.type]?.(card)}
    >
      <Face card={card} />
    </div>
  );
}
