import { useCallback, useEffect, useRef, useState } from 'react';
import BrandHeader from '../../features/home/components/BrandHeader.jsx';
import MainMenu from '../../features/home/components/MainMenu.jsx';
import TableIllustration from '../../features/home/components/TableIllustration.jsx';
import SetPasswordDialog from '../../features/auth/components/SetPasswordDialog.jsx';
import ProfileChip from '../../features/home/components/ProfileChip.jsx';
import CreateRoomForm from '../../features/rooms/components/CreateRoomForm.jsx';
import JoinRoomForm from '../../features/rooms/components/JoinRoomForm.jsx';
import WaitingRoom from '../../features/rooms/components/WaitingRoom.jsx';
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog.jsx';
import { LogOutIcon } from '../../components/Icons/Icons.jsx';
import { useLogout } from '../../features/auth/hooks/useLogout.js';
import { getStoredUser } from '../../services/authStorage.js';
import { clearCurrentRoomId, getCurrentRoomId, saveCurrentRoomId } from '../../services/roomStorage.js';
import './HomePage.css';

// Contenido del panel derecho
const PANELS = {
  TABLE: 'table',
  CREATE_ROOM: 'create-room',
  JOIN_ROOM: 'join-room',
  WAITING_ROOM: 'waiting-room',
};

/**
 * Pantalla de inicio (después de iniciar sesión).
 * El panel derecho muestra la mesa decorativa, "Crear sala", "Unirse a sala" o la sala de espera.
 * onLoggedOut: se llama cuando el usuario confirma el cierre de sesión.
 * onGameStarted({ gameId, mode }): la sala pasó a EN_CURSO y hay que abrir la mesa.
 * onOpenStats: abre la página de Estadísticas.
 * onOpenRules: abre la página ¿Cómo jugar?
 */
export default function HomePage({ onLoggedOut, onGameStarted, onOpenStats, onOpenRules }) {
  const [user, setUser] = useState(getStoredUser);
  // Cuentas creadas solo con Google: no tienen contraseña ni código de recuperación.
  const needsPassword = Array.isArray(user?.authMethods) && !user.authMethods.includes('local');
  const [roomId, setRoomId] = useState(getCurrentRoomId);
  const [panel, setPanel] = useState(() => (getCurrentRoomId() ? PANELS.WAITING_ROOM : PANELS.TABLE));
  const [menuSelection, setMenuSelection] = useState('create');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const { submit: logout, loading: loggingOut } = useLogout();

  const stageRef = useRef(null);
  const firstRender = useRef(true);

  const userName = user?.nickname || 'Jugador';

  useEffect(() => {
    document.title = 'muCARD · Inicio';
  }, []);

  // En móvil el panel queda debajo del menú: al cambiarlo, se desplaza hasta él.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (panel !== PANELS.TABLE && window.matchMedia('(max-width: 960px)').matches) {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [panel]);

  const handleMenuSelect = (option) => {
    if (option === 'stats') {
      onOpenStats?.();
      return;
    }
    if (option === 'rules') {
      onOpenRules?.();
      return;
    }
    const target = { create: PANELS.CREATE_ROOM, join: PANELS.JOIN_ROOM }[option];
    if (!target) return;
    setMenuSelection(option);
    // Si ya está en una sala, se queda en la sala de espera (el Lobby no permite dos salas activas).
    setPanel(roomId ? PANELS.WAITING_ROOM : target);
  };

  // Al crear una sala o unirse a una, se pasa a la sala de espera.
  const enterRoom = (room) => {
    saveCurrentRoomId(room.id);
    setRoomId(room.id);
    setPanel(PANELS.WAITING_ROOM);
  };

  const exitRoom = useCallback(() => {
    clearCurrentRoomId();
    setRoomId(null);
    setPanel(PANELS.TABLE);
  }, []);

  const handleConfirmLogout = async () => {
    await logout();
    setConfirmOpen(false);
    onLoggedOut?.();
  };

  const showTable = panel === PANELS.TABLE;

  return (
    <main className="home-page">
      <section className="home-page__menu">
        <BrandHeader />

        <div className="home-page__options">
          <MainMenu selected={menuSelection} onSelect={handleMenuSelect} />
        </div>

        <button type="button" className="home-page__logout" onClick={() => setConfirmOpen(true)}>
          <LogOutIcon />
          <span>Cerrar sesión</span>
        </button>
      </section>

      <section ref={stageRef} className={`home-page__stage${showTable ? '' : ' home-page__stage--panel'}`}>
        {showTable && (
          <>
            <div className="home-page__illustration">
              <TableIllustration />
            </div>
            <div className="home-page__profile">
              <ProfileChip name={userName} onClick={onOpenStats} onNicknameChange={setUser} />
            </div>
          </>
        )}

        {panel === PANELS.CREATE_ROOM && (
          <CreateRoomForm
            userId={user?.userId}
            userName={userName}
            onCreated={enterRoom}
            onClose={() => setPanel(PANELS.TABLE)}
          />
        )}

        {panel === PANELS.JOIN_ROOM && (
          <JoinRoomForm userId={user?.userId} userName={userName} onJoined={enterRoom} onClose={() => setPanel(PANELS.TABLE)} />
        )}

        {panel === PANELS.WAITING_ROOM && roomId && (
          <WaitingRoom
            roomId={roomId}
            userId={user?.userId}
            userName={userName}
            onLeft={exitRoom}
            onRoomClosed={exitRoom}
            onGameStarted={onGameStarted}
          />
        )}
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
      {needsPassword && <SetPasswordDialog onDone={setUser} />}
    </main>
  );
}