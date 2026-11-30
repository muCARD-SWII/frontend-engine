import './PlayingCard.css';

/** Carta decorativa: borde blanco, color de fondo, óvalo central y esquina. */
export default function PlayingCard({ color, corner, value, className = '' }) {
  return (
    <div className={`playing-card playing-card--${color} ${className}`} aria-hidden="true">
      <span className="playing-card__corner">{corner}</span>
      <span className="playing-card__oval">
        <span className="playing-card__value">{value}</span>
      </span>
    </div>
  );
}
