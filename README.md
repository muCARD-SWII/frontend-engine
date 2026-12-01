# muCARD — Frontend

Aplicación web de muCARD hecha con **React 19** y **Vite 8**. Es una SPA sin librería de rutas: la
pantalla activa se controla con un estado en `src/App.jsx`.

| Herramienta               | Versión (según `package-lock.json`) |
| ------------------------- | ----------------------------------- |
| React / react-dom         | 19.3.1                              |
| Vite                      | 8.4.0                               |
| @vitejs/plugin-react      | 6.3.0                               |

## Requisitos

- **Node.js `^20.19.0` o `>=22.12.0`** (requisito de Vite 8 y del plugin de React). El repo no define `engines`.
- npm.
- Los backends corriendo en la misma máquina (solo escuchan en `127.0.0.1`):

| Servicio                    | Puerto | Para qué                                   |
| --------------------------- | ------ | ------------------------------------------ |
| identity-auth-service       | 3001   | Login, registro, Google, contraseña, apodo |
| Lobby (salas-service)       | 8082   | Salas, sala de espera, estadísticas        |
| Game Engine                 | 8000   | WebSocket de las partidas                  |

Sin Identity no se puede entrar; sin Lobby no hay salas ni estadísticas; sin Game Engine las mesas no conectan.

## Puesta en marcha (desarrollo)

```bash
npm install
cp .env.example .env    # opcional: solo define VITE_GAME_AUTH_MODE y VITE_GOOGLE_CLIENT_ID
npm run dev             # http://127.0.0.1:5173
```

El servidor de desarrollo escucha solo en `127.0.0.1:5173`. Si `localhost` no abre, usa `127.0.0.1`.

## Scripts

| Comando           | Qué hace                                                                                     |
| ----------------- | -------------------------------------------------------------------------------------------- |
| `npm run dev`     | Servidor de desarrollo de Vite en `127.0.0.1:5173`, con recarga en caliente.                 |
| `npm run build`   | Compila a `dist/`.                                                                           |
| `npm run preview` | Sirve `dist/` en `127.0.0.1:5173` (hay que hacer `build` antes). Para uso continuo.          |

## Cómo llega el navegador a los backends

El navegador solo habla con el frontend. `vite.config.js` reenvía (proxy) estas rutas a los servicios
de la misma máquina, tanto en `dev` como en `preview`:

| Ruta del frontend | Destino                    | Notas                                          |
| ----------------- | -------------------------- | ---------------------------------------------- |
| `/identity/*`     | `http://127.0.0.1:3001/*`  | se quita el prefijo `/identity`                |
| `/lobby/*`        | `http://127.0.0.1:8082/*`  | se quita el prefijo `/lobby`                   |
| `/game/*`         | `http://127.0.0.1:8000/*`  | WebSocket habilitado; se quita `/game`         |

Así, por ejemplo, `POST /identity/auth/login` llega a `POST /auth/login` de Identity.

Vite acepta peticiones solo de `localhost`, `127.0.0.1` y `*.ts.net` (`allowedHosts`).

## Variables de entorno

Se leen en `src/config/env.js`. Van en `.env` (no se sube a git). Las variables `VITE_*` se incrustan
al compilar: si cambias una, reinicia `npm run dev` o vuelve a hacer `npm run build`.

| Variable                  | Por defecto                                   | Descripción                                                                                                                                                 |
| ------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_IDENTITY_API_URL`   | `/identity`                                   | Base de identity-auth-service. Por defecto pasa por el proxy de Vite.                                                                                       |
| `VITE_LOBBY_API_URL`      | `/lobby`                                      | Base del Lobby. Por defecto pasa por el proxy de Vite.                                                                                                      |
| `VITE_GAME_ENGINE_WS_URL` | `ws://<host>/game` (`wss` si la página es https) | Base del WebSocket del Game Engine. Se agrega `/ws/games/{gameId}?token=...`. Si la pones directa (p. ej. `ws://localhost:8000`) no se usa el proxy.        |
| `VITE_GAME_AUTH_MODE`     | `dev`                                         | `jwt` envía el JWT de Identity al Game Engine. Cualquier otro valor usa `dev`: token `dev:<userId>:<apodo>`. Debe coincidir con `AUTH_MODE` del Game Engine. |
| `VITE_GOOGLE_CLIENT_ID`   | (vacío)                                       | Client ID de OAuth de Google, el mismo `GOOGLE_CLIENT_ID` de Identity. Vacío = el botón de Google aparece deshabilitado.                                    |

Si pones `VITE_IDENTITY_API_URL` o `VITE_LOBBY_API_URL` con una URL absoluta, el navegador llama
directamente a ese servidor (sin proxy) y el backend debe permitir CORS.

## Estructura de `src/`

```
src/
├── main.jsx / App.jsx          # arranque (StrictMode) y cambio de pantalla; decide login, inicio o partida
├── styles/global.css           # variables de color, tipografías y reset
├── config/env.js               # lectura de variables VITE_*
├── services/
│   ├── httpClient.js           # fetch + ApiError (GET, POST, PUT, PATCH, DELETE)
│   ├── authService.js          # /auth/login, register, google, recover, set-password, logout
│   ├── userService.js          # PATCH /users/me (cambiar apodo)
│   ├── lobbyService.js         # endpoints /salas del Lobby
│   ├── statsService.js         # endpoints /estadisticas del Lobby
│   ├── authStorage.js          # token y usuario en localStorage
│   ├── roomStorage.js          # sala actual en localStorage
│   └── gameStorage.js          # partida actual en localStorage
├── components/                 # UI reutilizable: Logo, Button, TextField, PasswordField, Divider, Icons,
│                               #   PlayingCard (+ WildCard), ConfirmDialog, PageTopBar
├── features/
│   ├── auth/                   # components (AuthLayout, LoginForm, RegisterForm, RecoverPasswordForm,
│   │                           #   GoogleButton, SetPasswordDialog, CardFan...), hooks (useLogin, useRegister,
│   │                           #   useRecoverPassword, useLogout), utils (validaciones, mensajes, googleIdentity)
│   ├── home/                   # BrandHeader, MainMenu, ProfileChip, TableIllustration; useUpdateNickname
│   ├── rooms/                  # CreateRoomForm, JoinRoomForm, WaitingRoom, PlayerList...; useCreateRoom,
│   │                           #   useJoinRoom, useWaitingRoom; gameModes, roomCode
│   ├── game/                   # piezas comunes de las mesas: GameScreen, GameChat, GameToasts, GameOverDialog,
│   │                           #   TurnQueue, OpponentSeat, TargetPickerDialog; useGameConnection (WebSocket),
│   │                           #   useGameSession (estado común), useToasts; gameToken, gameErrors, commonEvents
│   ├── stop99/                 # Stop99Game, Stop99Board, Stop99Hand, Stop99Card; stop99Events, stop99Rules
│   ├── solo/                   # SoloGame, SoloBoard, SoloHand, SoloCard, SoloCallButton, ColorPickerDialog;
│   │                           #   soloEvents, soloRules
│   ├── sixseven/               # SixSevenGame, SixSevenBoard, SixSevenHand, SixSevenSeat, SixSevenScoreboard;
│   │                           #   sixSevenEvents, sixSevenRules
│   ├── stats/                  # StatCards, ModeTabs, ModeBreakdown, RecentGames; useStats, format
│   └── rules/                  # GameTabs, RulesHero, RuleSection, RuleCardIcon; rulesContent.jsx
└── pages/
    ├── LoginPage/              # inicio de sesión (con Google)
    ├── RegisterPage/           # registro (con Google)
    ├── ForgotPasswordPage/     # recuperar contraseña con código
    ├── HomePage/               # inicio: menú + panel (mesa, crear sala, unirse, sala de espera)
    ├── StatsPage/              # estadísticas del jugador
    ├── RulesPage/              # ¿Cómo jugar?
    └── GamePage/               # partida en curso (Stop99, Solo y SixSeven)
```

## Navegación

`App.jsx` decide la pantalla al cargar:

- Sin sesión válida (token guardado que no ha expirado) → login.
- Con sesión → inicio, o directamente la mesa si había una partida guardada en `localStorage`
  (así se vuelve a la mesa al recargar).

Desde el inicio se llega a crear sala, unirse, estadísticas y ¿Cómo jugar?. Cerrar sesión regresa al login.

## Login

Usa `POST /identity/auth/login` con `{ email, password }` (el correo se recorta de espacios).
La respuesta `{ token, user }` se guarda en `localStorage` (`mucard.token`, `mucard.user`).
El token se envía como `Authorization: Bearer <token>` en las rutas protegidas. El frontend lee su
claim `exp` (sin verificar la firma) para saber si la sesión sigue vigente.

## Login con Google

El botón oficial de Google (Google Identity Services, script de `accounts.google.com/gsi/client`)
entrega un ID token que se envía a `POST /identity/auth/google` con `{ idToken }`. La respuesta
`{ token, user }` se guarda igual que en el login.

- Requiere `VITE_GOOGLE_CLIENT_ID`. En Google Cloud, el Client ID de tipo "Aplicación web" debe tener
  como **Orígenes de JavaScript autorizados** el origen desde el que se abre el frontend
  (p. ej. `http://localhost:5173`, o la URL `https://<pc>.<tailnet>.ts.net` si se usa Tailscale).
- Sin Client ID, o si no carga el script de Google, el botón aparece deshabilitado con una nota.
- Está en las pantallas de login y registro.

## Registro

Usa `POST /identity/auth/register` con `{ email, password, nickname }`. La respuesta `201` trae
`{ token, user, recoveryCode }`: la sesión se guarda como en el login y el `recoveryCode`
(6 dígitos) se muestra una sola vez para que el usuario lo guarde. Si el correo ya existe, Identity
responde `409 EMAIL_ALREADY_IN_USE`.

## Contraseña para cuentas de Google

Una cuenta creada con Google no tiene contraseña (su `authMethods` no incluye `local`). Al entrar al
inicio se abre una ventana obligatoria, `SetPasswordDialog`, que pide crear la contraseña
(mínimo 8 caracteres y un número) con `POST /identity/auth/set-password` (`{ password }`, con el token).
Identity responde `{ user, recoveryCode }`; la ventana muestra el código y no se cierra hasta que el
usuario confirma que lo guardó. Después la cuenta entra también con correo y contraseña, y puede usar
"¿Olvidaste tu contraseña?". Esto requiere que Identity devuelva `recoveryCode` en `set-password`.

## Recuperar contraseña

"¿Olvidaste tu contraseña?" (en el login) abre `ForgotPasswordPage` con correo, código de recuperación
(el de 6 dígitos que se mostró al registrarse), nueva contraseña y confirmación. Usa
`POST /identity/auth/recover` con `{ email, codeId, newPassword }`. Si sale bien, el código usado deja de
servir y se muestra el nuevo (`newRecoveryCode`) para que el usuario lo guarde.

## Cambiar el apodo

En el inicio, el lápiz de la tarjeta del jugador (`ProfileChip`) cambia el apodo (3 a 20 caracteres).
Usa `PATCH /identity/users/me` con `{ nickname }` y `Authorization: Bearer <token>`; la respuesta
actualiza el usuario guardado en `localStorage`. Las estadísticas no se pierden porque el Lobby las
guarda por `userId`, que no cambia. Las salas nuevas y las uniones usan el apodo nuevo.

## Cerrar sesión

Confirmado el diálogo, el frontend: deja la sala activa si la hay (`DELETE /salas/salirSalaActiva`),
llama a `POST /identity/auth/logout` y borra la sesión, la sala y la partida guardadas en el navegador.
La sesión se borra aunque las peticiones fallen (el logout es stateless).

## Salas (Lobby)

Todas las rutas del Lobby van por `/lobby` (proxy a 8082).

- **Modos y jugadores:** Solo se juega con 3. SixSeven y Stop99 de 2 a 4.
- **Crear sala:** `POST /lobby/salas/crearSala` con `{ modoJuego, creadorId, capacidadMaxima, apodo }`.
  Pasa a la sala de espera.
- **Unirse a sala:** `POST /lobby/salas/unirseSala` con `{ codigo, usuarioId, apodo }`. El código tiene
  6 caracteres (sin O, 0, I ni 1); se normaliza a mayúsculas antes de enviarlo. Si el usuario ya está en
  otra sala activa, el botón "Salir de esa sala…" llama a `DELETE /salas/salirSalaActiva` y reintenta.
- **Sala de espera:** no hay WebSocket en el Lobby. Cada **3 segundos** se consultan
  `GET /salas/salaById/{id}` y `GET /salas/participantes/{id}` (polling). Si la sala responde 404, se
  vuelve al inicio.
- **Listo** (jugadores que no son el creador): `PUT /salas/marcarListo/{id}?usuarioId=`.
- **Iniciar partida** (solo el creador, con todos listos): `POST /salas/iniciarPartida/{id}?usuarioId=`.
  Si el Game Engine no responde, el Lobby devuelve 502/503 y la sala sigue en espera.
- **Salir / abandonar:** `DELETE /salas/salirSala/{id}?usuarioId=`. También se llama al dejar la mesa de
  una partida, por si el Lobby no se enteró.
- Si la sala pasa a `EN_CURSO` y el modo tiene mesa en el frontend, todos los jugadores de la sala pasan
  a la mesa automáticamente. Un modo sin mesa muestra un aviso.
- Recargar la página vuelve a la sala de espera (se guarda `mucard.roomId`).

## Partidas (Game Engine)

- Cuando el anfitrión inicia la sala, el Lobby crea la partida en el Game Engine con **`gameId` = id de la
  sala**.
- La mesa abre `GAME_ENGINE_WS_URL/ws/games/{gameId}?token=...`. Con `VITE_GAME_AUTH_MODE=dev` el token es
  `dev:<userId>:<apodo>`; con `jwt`, el JWT de Identity.

### Mensajes WebSocket

Del cliente al servidor:

- `{"type":"command","commandId":"<uuid>","action":"...","payload":{...}}` — jugadas.
- `{"type":"chat","commandId":"<uuid>","text":"..."}` — chat (máximo 500 caracteres en la interfaz).

Del servidor al cliente:

- `view` — estado de la mesa y la mano propia (`payload`, `sequence`, y `ackCommandId` cuando confirma una
  jugada). Se conserva el más reciente por `sequence`.
- `event` — `{ name, payload }`. Se convierte en avisos (toasts) según el juego. Ej.: `TURN_CHANGED`,
  `PLAYER_LEFT`, `PLAYER_DISCONNECTED`, `PLAYER_RECONNECTED`, `GAME_OVER`.
- `chat` — mensaje con `sequence`, `from.username`, texto y hora. Se ordena por `sequence`, se quitan
  duplicados y se guardan los últimos 200.
- `error` — `{ code, message?, commandId? }`. Si lleva `commandId`, es la respuesta a una jugada rechazada
  (el estado no cambia); si no, es el motivo previo a un cierre.

### Acciones por juego

- **Stop99:** `PLAY_CARD` con `{ cardId }`. Las cartas Stop99 no se pueden jugar (se descartan solas con 4);
  las que te harían pasar de 99 se marcan con "Te pasas".
- **Solo:** `PLAY_CARD` con `{ cardId }` (y `{ cardId, chosenColor }` en los comodines), `DRAW_CARD`,
  `PASS_TURN` (tras robar) y `CALL_SOLO`. Las cartas jugables se resaltan según la pila y el color actual.
- **SixSeven:** `DRAW_CARD`, `STAND` (plantarse), `USE_FREEZE` y `USE_MINUS` con `{ targetPlayerId }`.
  Las cartas de todos son públicas; se muestra el puntaje que sumarías al plantarte y un marcador con el
  avance hacia la meta.
- **Común:** `LEAVE_GAME` (abandonar). El servidor responde cerrando la conexión con código 1000 y se vuelve
  al inicio.

Una jugada queda "pendiente" hasta que llega el `view` que la confirma; si no llega en 8 segundos, se
libera la mano.

### Conexión

- Si se corta, se reintenta con espera creciente (1 s, 2 s, 4 s… hasta 10 s).
- No se reintenta con los códigos de cierre 1000 (saliste), 4401 (sesión no válida), 4403 (no perteneces a
  la partida), 4404 (la partida no existe) ni 4409 (la partida está abierta en otra pestaña).
- Al recargar la página se vuelve a la mesa (se guarda `mucard.game`).
- Los avisos de la mesa muestran si un jugador se desconectó o volvió.

### Chat

Un botón flotante en la mesa abre el panel de chat. Está en las tres mesas porque lo monta `GameScreen`.
Sin conexión, el envío avisa y no se pierde el texto escrito.

## Estadísticas

- **Página "Estadísticas"** (menú, o tocando la tarjeta del jugador). Pestañas **General**, **Solo**,
  **SixSeven** y **Stop99**: las tarjetas (partidas, victorias, % de victorias, racha actual y mejor racha) y
  las últimas partidas cambian según la pestaña.
- **Últimas partidas:** modo, resultado, posición, puntos (SixSeven) y fecha. "Ver más partidas" pide 10
  más cada vez, hasta 50.
- Usa `GET /lobby/estadisticas/{userId}` y `GET /lobby/estadisticas/{userId}/historial?modo=&limite=`
  (`modo`: `SOLO`, `SIXSEVEN` o `STOP99`; `limite` de 1 a 50).
- Las calcula el Lobby a partir de las partidas terminadas que publica el Game Engine.

## ¿Cómo jugar?

- **Página "¿Cómo jugar?"** (menú). Pestañas **Solo**, **SixSeven** y **Stop99**: objetivo, baraja,
  preparación, turno, cartas especiales y cómo se gana.
- Es contenido fijo del frontend (`src/features/rules/rulesContent.jsx`); no llama a ningún backend.

## Acceso remoto con Tailscale

Solo se publica el frontend. Los microservicios escuchan en `127.0.0.1` y el navegador los alcanza a
través de `/identity`, `/lobby` y `/game`, que reenvía Vite. Así hay un único origen público.

1. Levantar los backends en la misma máquina, escuchando en `127.0.0.1` (p. ej. con Docker, publicando
   los puertos solo en `127.0.0.1`; ver sus README).
2. Compilar y servir el frontend en `127.0.0.1:5173`:
   ```bash
   npm install
   npm run build
   npm run preview
   ```
3. Publicar el puerto del frontend en la tailnet con HTTPS. Requiere MagicDNS y HTTPS Certificates activados
   en la consola de Tailscale. Verifica la sintaxis con `tailscale serve --help`:
   ```bash
   tailscale serve --bg http://127.0.0.1:5173
   ```
4. Compartir `https://<pc>.<tailnet>.ts.net` con los compañeros conectados a la tailnet. Si se usa Google,
   añade ese origen en "Orígenes de JavaScript autorizados" del Client ID.

Revisa el estado con `tailscale serve status`. El WebSocket de la partida usa `wss` automáticamente porque
la página se abre con https. El host `*.ts.net` ya está permitido en `vite.config.js`.

## Notas

- No hay tests ni linter configurados en este repo.
- `.env` está en `.gitignore`; no subas secretos a git.
