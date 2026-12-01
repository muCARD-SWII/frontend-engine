import { useCallback, useState } from 'react';
import { updateNickname } from '../../../services/userService.js';
import { getStoredUser, getToken, saveStoredUser } from '../../../services/authStorage.js';
import { getNicknameErrorMessage } from '../utils/nicknameErrors.js';

/** Cambia el apodo en Identity y actualiza el usuario guardado en el navegador. */
export function useUpdateNickname() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = useCallback(async (nickname) => {
    setLoading(true);
    setError('');
    try {
      const updated = await updateNickname(getToken(), nickname.trim());
      const user = { ...getStoredUser(), ...updated };
      saveStoredUser(user);
      return user;
    } catch (err) {
      setError(getNicknameErrorMessage(err));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { submit, loading, error, clearError: useCallback(() => setError(''), []) };
}
