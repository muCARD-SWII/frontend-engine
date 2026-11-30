import './TurnBanner.css';

/** Aviso del estado del turno. tone: 'mine' (tu turno) | 'neutral' | 'danger' | 'warning' */
export default function TurnBanner({ tone = 'neutral', children }) {
  return (
    <div className={`turn-banner turn-banner--${tone}`} role="status" aria-live="polite">
      <span className="turn-banner__dot" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
