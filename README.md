# muCARD — Frontend

Frontend web de muCARD hecho con **React 19 + Vite 8**.

## Requisitos

- Node.js 20.19+ o 22.12+ (requisito de Vite 8)
- El microservicio **identity-auth-service** corriendo (por defecto en `http://localhost:3001`)
- El microservicio **lobby** (salas-service) corriendo (por defecto en `http://localhost:8082`)
- El **Game Engine** corriendo (por defecto en `ws://localhost:8000`) para jugar las partidas

## Puesta en marcha

```bash
npm install
cp .env.example .env    # ajusta VITE_IDENTITY_API_URL si Identity no está en localhost:3001
npm run dev             # http://localhost:5173
```

Otros comandos: `npm run build` (compila a `dist/`) y `npm run preview` (sirve la compilación).

## Variables de entorno

| Variable                  | Por defecto             | Descripción                                                                                           |
| ------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------- |
| `VITE_IDENTITY_API_URL`   | `http://localhost:3001` | URL base de identity-auth-service                                                                     |
| `VITE_LOBBY_API_URL`      | `http://localhost:8082` | URL base del Lobby (salas-service)                                                                    |
| `VITE_GAME_ENGINE_WS_URL` | `ws://localhost:8000`   | URL del WebSocket del Game Engine                                                                     |
| `VITE_GAME_AUTH_MODE`     | `dev`                   | Igual que `AUTH_MODE` del Game Engine: `dev` (token `dev:<userId>:<apodo>`) o `jwt` (JWT de Identity) |
| `VITE_GOOGLE_CLIENT_ID`   | (vacío)                 | Client ID de OAuth de Google (el mismo `GOOGLE_CLIENT_ID` de Identity). Vacío = botón deshabilitado   |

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
│   ├── statsService.js         # endpoints /estadisticas del Lobby
│   └── roomStorage.js          # recuerda la sala actual
├── components/                 # UI reutilizable: Logo, Button, TextField, PasswordField, Divider, Icons,
│                               #   PlayingCard, WildCard, ConfirmDialog, PageTopBar
├── features/auth/
│   ├── components/             # AuthLayout, AuthHero, CardFan, LoginForm, RegisterForm, GoogleButton
│   ├── hooks/                  # useLogin, useRegister, useLogout
│   └── utils/                  # validaciones y mensajes de error
├── features/home/components/   # BrandHeader, MainMenu, TableIllustration, ProfileChip
├── features/rooms/             # Crear sala y sala de espera (componentes, hooks, modos de juego)
├── features/game/              # Piezas comunes de las mesas: conexión WebSocket, avisos, turnos, rivales
├── features/stop99/            # Mesa de Stop99 (cartas, mesa central, mano y reglas de ayuda)
├── features/solo/              # Mesa de Solo (cartas de colores, mazo y pila, mano, selector de color)
├── features/stats/             # Estadísticas: tarjetas, por modo, últimas partidas y pestañas
├── features/rules/             # ¿Cómo jugar?: textos de las reglas, pestañas, tarjeta principal y secciones
├── features/sixseven/          # Mesa de SixSeven (cartas, asientos con cartas visibles, marcador, Freeze/Resta)
└── pages/
    ├── LoginPage/              # pantalla de inicio de sesión
    ├── RegisterPage/           # pantalla de registro
    ├── HomePage/               # inicio: menú + panel (mesa, crear sala, sala de espera)
    ├── StatsPage/              # página de estadísticas del jugador
    ├── RulesPage/              # página ¿Cómo jugar? (reglas de cada juego)
    └── GamePage/               # partida en curso (Stop99, Solo y SixSeven)
```

## Login

Usa `POST {VITE_IDENTITY_API_URL}/auth/login` con `{ email, password }`.
La respuesta `{ token, user }` se guarda en `localStorage` (`mucard.token`, `mucard.user`).
El token es un JWT RS256 que expira en 1 hora; para rutas protegidas se envía como
`Authorization: Bearer <token>`.

## Login con Google

El botón oficial de Google (Google Identity Services) entrega un ID token que se envía a
`POST /auth/google` con `{ idToken }`; la respuesta `{ token, user }` se guarda igual que en el login.
Requiere `VITE_GOOGLE_CLIENT_ID` (Client ID "Aplicación web" con `http://localhost:5173` en
"Orígenes de JavaScript autorizados"). Funciona en las pantallas de login y registro.

## Registro

Usa `POST {VITE_IDENTITY_API_URL}/auth/register` con `{ email, password, nickname }`.
La respuesta `201` trae `{ token, user, recoveryCode }`: la sesión se guarda igual que en el login y el
`recoveryCode` (6 dígitos) se muestra una sola vez para que el usuario lo guarde.
Si el correo ya existe, el backend responde `409 EMAIL_ALREADY_IN_USE`.

## Contraseña para cuentas de Google

Las cuentas creadas con Google no tienen contraseña ni código de recuperación (`authMethods` sin `local`).
Al entrar al inicio aparece una ventana obligatoria para crear la contraseña (`POST /auth/set-password` con
`{ password }` y el token); el identity responde `{ user, recoveryCode }` y la ventana muestra el código,
que hay que confirmar que se guardó antes de continuar. Desde ahí la cuenta entra también con correo y
contraseña, y puede usar "¿Olvidaste tu contraseña?". Requiere el identity con el commit que entrega el
código en `set-password` (rama `tailscale-setup`).

## Recuperar contraseña

"¿Olvidaste tu contraseña?" (en el login) abre un formulario con correo, código de recuperación
(el de 6 dígitos que se mostró al registrarse), nueva contraseña y confirmación.
Usa `POST /auth/recover` con `{ email, codeId, newPassword }`. Si sale bien, el código usado deja de
servir y se muestra el nuevo (`newRecoveryCode`) para que el usuario lo guarde.

## Cambiar el apodo

En el inicio, el lápiz junto a la tarjeta del jugador permite cambiar el apodo (3 a 20 caracteres).
Usa `PATCH {VITE_IDENTITY_API_URL}/users/me` con `{ nickname }` y el header `Authorization: Bearer <token>`;
la respuesta actualiza el usuario guardado en `localStorage`. Las estadísticas no se pierden porque el
Lobby las guarda por `userId`, que no cambia. Las salas nuevas usan el apodo nuevo.

## Salas (Lobby)

- **Crear sala:** `POST /salas/crearSala` con `{ modoJuego, creadorId, capacidadMaxima }`. Los límites de
  jugadores son los de `SalaService`: Solo 3, SixSeven y Stop99 de 2 a 4 (el máximo del Game Engine).
- **Sala de espera:** consulta `GET /salas/salaById/{id}` y `GET /salas/participantes/{id}` cada 3 segundos
  (el Lobby no tiene WebSocket).
  - **Unirse a sala:** `POST /salas/unirseSala` con `{ codigo, usuarioId }`. El código (6 caracteres, sin O, 0,
    I ni 1) se normaliza a mayúsculas antes de enviarlo.
- **Marcar como listo** (jugadores que se unieron): `PUT /salas/marcarListo/{id}?usuarioId=`.
- **Iniciar partida:** `POST /salas/iniciarPartida/{id}?usuarioId=` (solo el creador, con todos listos).
- **Salir / abandonar:** `DELETE /salas/salirSala/{id}?usuarioId=`. También se llama al dejar la mesa de una
  partida (por si el evento de Kafka no llega) y, al cerrar sesión, `DELETE /salas/salirSalaActiva?usuarioId=`.
- **"El usuario ya está en una sala activa":** crear sala y unirse a sala muestran el botón "Salir de esa sala…",
  que usa `DELETE /salas/salirSalaActiva?usuarioId=` y vuelve a intentar.

## Partidas (Game Engine)

- Cuando el anfitrión inicia la sala, el Lobby crea la partida en el Game Engine con **gameId = id de la sala**.
  Todos los jugadores de la sala de espera lo detectan (polling) y pasan a la mesa.
- La mesa se conecta a `ws://.../ws/games/{gameId}?token=...` y recibe mensajes `view` (estado de la mesa y
  mano propia), `event` (avisos) y `error` (jugada rechazada).
- **Stop99:** jugar una carta envía `{"type":"command","action":"PLAY_CARD","payload":{"cardId":...}}`.
  Las cartas Stop99 no se pueden jugar; las que te harían pasar de 99 se marcan con "Te pasas".
- **Solo:** `PLAY_CARD` (`{ cardId }`, y `{ cardId, chosenColor }` en los comodines), `DRAW_CARD`, `PASS_TURN`
  (tras robar) y `CALL_SOLO` (al quedar con una carta; si se termina sin cantar, el servidor hace robar 2).
  Las cartas jugables se resaltan según la carta de la pila y el color actual.
- **SixSeven:** `DRAW_CARD` (robar), `STAND` (plantarse), `USE_FREEZE` y `USE_MINUS` con `{ targetPlayerId }`.
  Las cartas de todos son públicas; se muestra el puntaje que sumarías al plantarte (números y +n, por cada ×n)
  y un marcador con el avance hacia la meta de puntos.
- **Abandonar:** envía `LEAVE_GAME`; el servidor cierra la conexión y se vuelve al inicio.
- Si se corta la conexión se reintenta sola; si recargas la página vuelves a la mesa.

## Estadísticas

- **Página "Estadísticas"** (opción del menú; "Volver al inicio" regresa al menú). Pestañas **General**,
  **Solo**, **SixSeven** y **Stop99**: las tarjetas (partidas jugadas, victorias, % de victorias, racha actual
  y mejor racha) y las últimas partidas cambian según la pestaña; "Por modo de juego" resalta el modo elegido.
- **Últimas partidas:** modo, resultado (Ganó / Perdió / Abandonó), posición, puntos (SixSeven) y fecha.
  "Ver más partidas" carga 10 más, hasta 50.
- Usa `GET /estadisticas/{userId}` y `GET /estadisticas/{userId}/historial?modo=&limite=` del Lobby.
- El Lobby las calcula con las partidas terminadas que el Game Engine publica en Kafka (`GameFinished`):
  victoria = quedar en la posición 1; abandonar o ser eliminado cuenta como derrota; la racha cuenta
  victorias seguidas. Solo cuentan las partidas jugadas con el Game Engine en `MESSAGING=kafka`.

## ¿Cómo jugar?

- **Página "¿Cómo jugar?"** (opción del menú; "Volver al inicio" regresa al menú). Pestañas **Solo**,
  **SixSeven** y **Stop99**: al cambiar de pestaña cambian el objetivo, los datos clave, la baraja, la
  preparación, el turno, las cartas especiales y cómo se gana.
- Es contenido fijo del frontend (`src/features/rules/rulesContent.jsx`); no llama a ningún backend.

## Acceso remoto con Tailscale

Solo el frontend se publica. Los microservicios escuchan en `127.0.0.1` y el navegador
los alcanza a través de las rutas `/identity`, `/lobby` y `/game` que reenvía Vite.

1. Levantar los servicios de backend en la misma máquina (Docker, ver sus README).
2. Arrancar el frontend en modo servicio, en `127.0.0.1:5173`:
   ```
   npm install
   npm run build
   npm run preview
   ```
3. Publicarlo en la tailnet con HTTPS (requiere MagicDNS y HTTPS Certificates activados
   en la consola de Tailscale). Verifica la sintaxis con `tailscale serve --help`:
   ```
   tailscale serve --bg http://127.0.0.1:5173
   ```
4. Compartir la URL `https://<pc>.<tailnet>.ts.net` con los compañeros conectados a la tailnet.

Revisa el estado con `tailscale serve status`.
