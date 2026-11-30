import { useEffect } from 'react';
import AuthLayout from '../../features/auth/components/AuthLayout.jsx';
import LoginForm from '../../features/auth/components/LoginForm.jsx';

export default function LoginPage({ onCreateAccount, onLoginSuccess }) {
  useEffect(() => {
    document.title = 'muCARD · Iniciar sesión';
  }, []);

  return (
    <AuthLayout>
      <LoginForm onCreateAccount={onCreateAccount} onSuccess={onLoginSuccess} />
    </AuthLayout>
  );
}