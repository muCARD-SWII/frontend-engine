import { forwardRef, useId } from 'react';
import './TextField.css';

/**
 * Campo de texto con etiqueta, acción opcional junto a la etiqueta,
 * elemento al final del input (p. ej. botón de ojo), texto de ayuda y mensaje de error.
 * Si hay error, se muestra en lugar del texto de ayuda.
 */
const TextField = forwardRef(function TextField(
  { label, labelAction = null, endAdornment = null, hint = '', error = '', id, ...inputProps },
  ref,
) {
  const autoId = useId();
  const inputId = id || autoId;
  const messageId = `${inputId}-message`;
  const message = error || hint;

  return (
    <div className="field">
      <div className="field__label-row">
        <label className="field__label" htmlFor={inputId}>
          {label}
        </label>
        {labelAction}
      </div>
      <div className={`field__control${error ? ' field__control--error' : ''}`}>
        <input
          ref={ref}
          id={inputId}
          className="field__input"
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={message ? messageId : undefined}
          {...inputProps}
        />
        {endAdornment}
      </div>
      {message && (
        <p className={error ? 'field__error' : 'field__hint'} id={messageId}>
          {message}
        </p>
      )}
    </div>
  );
});

export default TextField;
