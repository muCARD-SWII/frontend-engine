import { forwardRef, useId } from 'react';
import './TextField.css';

/**
 * Campo de texto con etiqueta, acción opcional junto a la etiqueta,
 * elemento al final del input (p. ej. botón de ojo) y mensaje de error.
 */
const TextField = forwardRef(function TextField(
  { label, labelAction = null, endAdornment = null, error = '', id, ...inputProps },
  ref,
) {
  const autoId = useId();
  const inputId = id || autoId;
  const errorId = `${inputId}-error`;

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
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        {endAdornment}
      </div>
      {error && (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
});

export default TextField;
