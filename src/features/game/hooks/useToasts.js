import { useCallback, useEffect, useRef, useState } from 'react';

const DURATION_MS = 4500;
const MAX_TOASTS = 4;

/** Avisos temporales de la partida. tone: 'info' | 'success' | 'warning' | 'danger' */
export function useToasts() {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);
  const timers = useRef(new Set());

  useEffect(() => {
    const active = timers.current;
    return () => active.forEach(clearTimeout);
  }, []);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (text, tone = 'info') => {
      if (!text) return;
      const id = nextId.current++;
      setToasts((list) => [...list, { id, text, tone }].slice(-MAX_TOASTS));
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        dismiss(id);
      }, DURATION_MS);
      timers.current.add(timer);
    },
    [dismiss],
  );

  return { toasts, push, dismiss };
}
