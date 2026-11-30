import CardFan from '../../auth/components/CardFan.jsx';
import './BrandHeader.css';

/** Cabecera del inicio: abanico de cartas pequeño, nombre y modos de juego. */
export default function BrandHeader() {
  return (
    <header className="brand-header">
      <div className="brand-header__fan" aria-hidden="true">
        <CardFan />
      </div>
      <div>
        <p className="brand-header__name">muCARD</p>
        <p className="brand-header__modes">Solo · SixSeven · Stop99</p>
      </div>
    </header>
  );
}