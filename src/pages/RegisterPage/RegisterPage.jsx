import { useEffect } from 'react';
import AuthLayout from '../../features/auth/components/AuthLayout.jsx';
import RegisterForm from '../../features/auth/components/RegisterForm.jsx';

export default function RegisterPage({ onGoToLogin }) {
  useEffect(() => {
    document.title = 'muCARD · Crear cuenta';
  }, []);

  return (
    <AuthLayout>
      <RegisterForm onGoToLogin={onGoToLogin} />
    </AuthLayout>
  );
}