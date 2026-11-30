// Carga (una sola vez) la librería Google Identity Services, que muestra el botón
// oficial de Google y entrega un ID token (JWT de Google) al iniciar sesión.

const SCRIPT_URL = 'https://accounts.google.com/gsi/client';
let loading = null;

export function loadGoogleIdentity() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google);
  if (loading) return loading;

  loading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(window.google);
    script.onerror = () => {
      loading = null;
      reject(new Error('No se pudo cargar Google'));
    };
    document.head.appendChild(script);
  });
  return loading;
}
