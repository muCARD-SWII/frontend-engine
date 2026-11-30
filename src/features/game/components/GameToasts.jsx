import './GameToasts.css';

/** Pila de avisos de la partida (eventos y errores). */
export default function GameToasts({ toasts, onDismiss }) {
  return (
    <div className="game-toasts" aria-live="polite">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          className={`game-toast game-toast--${toast.tone}`}
          onClick={() => onDismiss(toast.id)}
          title="Cerrar aviso"
        >
          {toast.text}
        </button>
      ))}
    </div>
  );
}
