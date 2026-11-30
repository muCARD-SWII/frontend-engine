import './PlayingCard.css';

/** Carta comodín: fondo oscuro con cuatro bloques de color. Mismo tamaño configurable que PlayingCard. */
export default function WildCard({ className = '', style }) {
  return (
    <div className={`playing-card playing-card--black ${className}`} style={style} aria-hidden="true">
      <span className="playing-card__tiles">
        <span className="playing-card__tile playing-card__tile--red" />
        <span className="playing-card__tile playing-card__tile--blue" />
        <span className="playing-card__tile playing-card__tile--yellow" />
        <span className="playing-card__tile playing-card__tile--green" />
      </span>
    </div>
  );
}