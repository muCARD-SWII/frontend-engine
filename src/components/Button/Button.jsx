import './Button.css';

/**
 * Botón reutilizable.
 * variant: "primary" (amarillo) | "light" (blanco, p. ej. Google) | "secondary" (borde) | "danger" (rojo)
 */
export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled = false,
  icon = null,
  ...rest
}) {
  return (
    <button
      type={type}
      className={`btn btn--${variant}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="btn__spinner" aria-hidden="true" /> : icon}
      <span>{children}</span>
    </button>
  );
}