import Button from '../../../components/Button/Button.jsx';
import { GoogleIcon } from '../../../components/Icons/Icons.jsx';

/** Botón "Continuar con Google" (pendiente de conectar con POST /auth/google). */
export default function GoogleButton({ onClick, disabled }) {
  return (
    <Button variant="light" icon={<GoogleIcon />} onClick={onClick} disabled={disabled}>
      Continuar con Google
    </Button>
  );
}