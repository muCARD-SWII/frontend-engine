import './PlayingCard.css';

/**
 * Carta decorativa: borde blanco, color de fondo, óvalo central y esquina opcional.
 * El tamaño se controla con las variables CSS --card-w y --card-h (por defecto 146 x 206 px).
 */
export default function PlayingCard({ color, corner, value, className = '', style }) {
  return (
    <div className={`playing-card playing-card--${color} ${className}`} style={style} aria-hidden="true">
      {corner && <span className="playing-card__corner">{corner}</span>}
      <span className="playing-card__oval">
        <span className="playing-card__value">{value}</span>
      </span>
    </div>
  );
}