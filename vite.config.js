import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Un solo origen para el navegador: el frontend. Las rutas siguientes se reenvían a los
// microservicios que corren en esta misma máquina (solo escuchan en 127.0.0.1).
const proxy = {
  '/identity': {
    target: 'http://127.0.0.1:3001',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/identity/, ''),
  },
  '/lobby': {
    target: 'http://127.0.0.1:8082',
    changeOrigin: true,
    rewrite: (path) => path.replace(/^\/lobby/, ''),
  },
  '/game': {
    target: 'http://127.0.0.1:8000',
    changeOrigin: true,
    ws: true, // WebSocket de la partida
    rewrite: (path) => path.replace(/^\/game/, ''),
  },
};

// Vite rechaza hosts desconocidos (protección contra DNS rebinding). Se permiten el
// localhost y el dominio de Tailscale (*.ts.net) para entrar por https://<pc>.<tailnet>.ts.net.
const allowedHosts = ['localhost', '127.0.0.1', '.ts.net'];

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, host: '127.0.0.1', allowedHosts, proxy },
  preview: { port: 5173, host: '127.0.0.1', allowedHosts, proxy },
});
