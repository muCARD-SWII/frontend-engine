import PlayingCard from '../../../components/PlayingCard/PlayingCard.jsx';
import './CardFan.css';

/** Abanico de tres cartas de la ilustración del login. */
export default function CardFan() {
  return (
    <div className="card-fan">
      <PlayingCard className="card-fan__card card-fan__card--left" color="blue" corner="1" value="7" />
      <PlayingCard className="card-fan__card card-fan__card--middle" color="red" corner="+2" value="+2" />
      <PlayingCard className="card-fan__card card-fan__card--right" color="green" corner="99" value="99" />
    </div>
  );
}