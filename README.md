# muCARD — Frontend

Frontend web de muCARD hecho con **React 19 + Vite 8**.

## Requisitos

- Node.js 20.19+ o 22.12+ (requisito de Vite 8)
- El microservicio **identity-auth-service** corriendo (por defecto en `http://localhost:3001`)
- El microservicio **lobby** (salas-service) corriendo (por defecto en `http://localhost:8082`)

## Puesta en marcha

```bash
npm install
cp .env.example .env    # ajusta VITE_IDENTITY_API_URL si Identity no está en localhost:3001
npm run dev             # http://localhost:5173
```

Otros comandos: `npm run build` (compila a `dist/`) y `npm run preview` (sirve la compilación).

## Variables de entorno

| Variable                | Por defecto             | Descripción                        |
| ----------------------- | ----------------------- | ---------------------------------- |
| `VITE_IDENTITY_API_URL` | `http://localhost:3001` | URL base de identity-auth-service  |
| `VITE_LOBBY_API_URL`    | `http://localhost:8082` | URL base del Lobby (salas-service) |

## Estructura

```
src/
├── main.jsx / App.jsx          # arranque de la app
├── styles/global.css           # variables de color, tipografías y reset
├── config/env.js               # lectura de variables de entorno
├── services/
│   ├── httpClient.js           # fetch + ApiError (GET, POST, PUT, DELETE)
│   ├── authService.js          # /auth/login, /auth/register, /auth/logout
│   ├── authStorage.js          # guarda token y usuario en localStorage
│   ├── lobbyService.js         # endpoints /salas del Lobby
│   └── roomStorage.js          # recuerda la sala actual
├── components/                 # UI reutilizable: Logo, Button, TextField, PasswordField, Divider, Icons,
│                               #   PlayingCard, WildCard, ConfirmDialog
├── features/auth/
│   ├── components/             # AuthLayout, AuthHero, CardFan, LoginForm, RegisterForm, GoogleButton
│   ├── hooks/                  # useLogin, useRegister, useLogout
│   └── utils/                  # validaciones y mensajes de error
├── features/home/components/   # BrandHeader, MainMenu, TableIllustration, ProfileChip
├── features/rooms/             # Crear sala y sala de espera (componentes, hooks, modos de juego)
└── pages/
    ├── LoginPage/              # pantalla de inicio de sesión
    ├── RegisterPage/           # pantalla de registro
    └── HomePage/               # inicio: menú + panel (mesa, crear sala, sala de espera)
```

## Login

Usa `POST {VITE_IDENTITY_API_URL}/auth/login` con `{ email, password }`.
La respuesta `{ token, user }` se guarda en `localStorage` (`mucard.token`, `mucard.user`).
El token es un JWT RS256 que expira en 1 hora; para rutas protegidas se envía como
`Authorization: Bearer <token>`.

## Registro

Usa `POST {VITE_IDENTITY_API_URL}/auth/register` con `{ email, password, nickname }`.
La respuesta `201` trae `{ token, user, recoveryCode }`: la sesión se guarda igual que en el login y el
`recoveryCode` (6 dígitos) se muestra una sola vez para que el usuario lo guarde.
Si el correo ya existe, el backend responde `409 EMAIL_ALREADY_IN_USE`.

## Salas (Lobby)

- **Crear sala:** `POST /salas/crearSala` con `{ modoJuego, creadorId, capacidadMaxima }`. Los límites de
  jugadores son los de `SalaService`: Solo 3, SixSeven y Stop99 de 2 a 6.
- **Sala de espera:** consulta `GET /salas/salaById/{id}` y `GET /salas/participantes/{id}` cada 3 segundos
  (el Lobby no tiene WebSocket).
  - **Unirse a sala:** `POST /salas/unirseSala` con `{ codigo, usuarioId }`. El código (6 caracteres, sin O, 0,
    I ni 1) se normaliza a mayúsculas antes de enviarlo.
- **Marcar como listo** (jugadores que se unieron): `PUT /salas/marcarListo/{id}?usuarioId=`.
- **Iniciar partida:** `POST /salas/iniciarPartida/{id}?usuarioId=` (solo el creador, con todos listos).
- **Salir / abandonar:** `DELETE /salas/salirSala/{id}?usuarioId=`.
