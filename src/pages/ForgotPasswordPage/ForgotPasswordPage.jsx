import { useEffect } from 'react';
import AuthLayout from '../../features/auth/components/AuthLayout.jsx';
import RecoverPasswordForm from '../../features/auth/components/RecoverPasswordForm.jsx';

export default function ForgotPasswordPage({ onGoToLogin }) {
  useEffect(() => {
    document.title = 'muCARD · Recuperar contraseña';
  }, []);

  return (
    <AuthLayout>
      <RecoverPasswordForm onGoToLogin={onGoToLogin} />
    </AuthLayout>
  );
}
