import PlayingCard from '../../../components/PlayingCard/PlayingCard.jsx';
import WildCard from '../../../components/PlayingCard/WildCard.jsx';
import './TableIllustration.css';

/** Ilustración decorativa del panel derecho: mesa circular con cartas alrededor. */
export default function TableIllustration() {
  return (
    <div className="table-illustration" aria-hidden="true">
      <div className="table-illustration__table" />
      <PlayingCard className="table-illustration__card table-illustration__card--zero" color="yellow" value="0" />
      <WildCard className="table-illustration__card table-illustration__card--wild" />
      <PlayingCard className="table-illustration__card table-illustration__card--plus4" color="red" value="+4" />
      <PlayingCard className="table-illustration__card table-illustration__card--twelve" color="blue" value="12" />
    </div>
  );
}