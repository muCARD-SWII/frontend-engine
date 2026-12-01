import './SoloCallButton.css';

/** Botón ¡SOLO! fijo en la esquina inferior izquierda (el chat ocupa la derecha). */
export default function SoloCallButton({ visible, label, urgent, disabled, onClick }) {
  if (!visible) return null;
  return (
    <button
      type="button"
      className={`solo-call${urgent ? ' solo-call--urgent' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      {label}
    </button>
  );
}