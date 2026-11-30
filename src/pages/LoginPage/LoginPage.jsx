import { useEffect } from 'react';
import AuthLayout from '../../features/auth/components/AuthLayout.jsx';
import LoginForm from '../../features/auth/components/LoginForm.jsx';

export default function LoginPage({ onCreateAccount }) {
  useEffect(() => {
    document.title = 'muCARD · Iniciar sesión';
  }, []);

  return (
    <AuthLayout>
      <LoginForm onCreateAccount={onCreateAccount} />
    </AuthLayout>
  );
}