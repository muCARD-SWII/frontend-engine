import CardFan from '../../features/auth/components/CardFan.jsx';
import './PageTopBar.css';

function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

/** Barra superior de las páginas secundarias (Estadísticas, ¿Cómo jugar?): marca y "Volver al inicio". */
export default function PageTopBar({ onBack }) {
  return (
    <header className="page-topbar">
      <div className="page-topbar__brand">
        <span className="page-topbar__fan" aria-hidden="true">
          <CardFan />
        </span>
        <span className="page-topbar__name">muCARD</span>
      </div>
      <button type="button" className="page-topbar__back" onClick={onBack}>
        <BackIcon />
        <span>Volver al inicio</span>
      </button>
    </header>
  );
}
