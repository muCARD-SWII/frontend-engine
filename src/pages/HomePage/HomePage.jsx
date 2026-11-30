import { useEffect, useState } from 'react';
import BrandHeader from '../../features/home/components/BrandHeader.jsx';
import MainMenu from '../../features/home/components/MainMenu.jsx';
import TableIllustration from '../../features/home/components/TableIllustration.jsx';
import ProfileChip from '../../features/home/components/ProfileChip.jsx';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog.jsx';
import { LogOutIcon } from '../../components/Icons/Icons.jsx';
import { useLogout } from '../../features/auth/hooks/useLogout.js';
import { getStoredUser } from '../../services/authStorage.js';
import './HomePage.css';

/**
 * Pantalla de inicio (después de iniciar sesión).
 * onLoggedOut: se llama cuando el usuario confirma el cierre de sesión.
 */
export default function HomePage({ onLoggedOut }) {
  const [user] = useState(getStoredUser);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { submit: logout, loading: loggingOut } = useLogout();

  useEffect(() => {
    document.title = 'muCARD · Inicio';
  }, []);

  const handleConfirmLogout = async () => {
    await logout();
    setConfirmOpen(false);
    onLoggedOut?.();
  };

  return (
    <main className="home-page">
      <section className="home-page__menu">
        <BrandHeader />

        <div className="home-page__options">
          <MainMenu />
        </div>

        <button type="button" className="home-page__logout" onClick={() => setConfirmOpen(true)}>
          <LogOutIcon />
          <span>Cerrar sesión</span>
        </button>
      </section>

      <section className="home-page__stage">
        <div className="home-page__illustration">
          <TableIllustration />
        </div>
        <div className="home-page__profile">
          <ProfileChip name={user?.nickname || 'Jugador'} />
        </div>
      </section>

      <ConfirmDialog
        open={confirmOpen}
        title="¿Cerrar sesión?"
        message="Tendrás que volver a iniciar sesión para crear o unirte a una sala."
        confirmLabel="Cerrar sesión"
        cancelLabel="Cancelar"
        loading={loggingOut}
        onConfirm={handleConfirmLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </main>
  );
}