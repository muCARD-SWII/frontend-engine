import { forwardRef, useState } from 'react';
import TextField from '../TextField/TextField.jsx';
import { EyeIcon, EyeOffIcon } from '../Icons/Icons.jsx';
import './PasswordField.css';

/** Campo de contraseña con botón para mostrar u ocultar el texto. */
const PasswordField = forwardRef(function PasswordField(props, ref) {
  const [visible, setVisible] = useState(false);

  const toggle = (
    <button
      type="button"
      className="password-toggle"
      onClick={() => setVisible((v) => !v)}
      aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      aria-pressed={visible}
    >
      {visible ? <EyeOffIcon /> : <EyeIcon />}
    </button>
  );

  return <TextField ref={ref} type={visible ? 'text' : 'password'} endAdornment={toggle} {...props} />;
});

export default PasswordField;
