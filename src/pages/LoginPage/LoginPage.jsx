import AuthHero from '../../features/auth/components/AuthHero.jsx';
import LoginForm from '../../features/auth/components/LoginForm.jsx';
import './LoginPage.css';

export default function LoginPage() {
  return (
    <main className="login-page">
      <AuthHero />
      <section className="login-page__panel">
        <LoginForm />
      </section>
    </main>
  );
}
