# muCARD — Frontend

Frontend web de muCARD hecho con **React 19 + Vite 8**.

## Requisitos

- Node.js 20.19+ o 22.12+ (requisito de Vite 8)
- El microservicio **identity-auth-service** corriendo (por defecto en `http://localhost:3001`)

## Puesta en marcha

```bash
npm install
cp .env.example .env    # ajusta VITE_IDENTITY_API_URL si Identity no está en localhost:3001
npm run dev             # http://localhost:5173
```

Otros comandos: `npm run build` (compila a `dist/`) y `npm run preview` (sirve la compilación).

## Variables de entorno

| Variable                | Por defecto             | Descripción                       |
| ----------------------- | ----------------------- | --------------------------------- |
| `VITE_IDENTITY_API_URL` | `http://localhost:3001` | URL base de identity-auth-service |

## Estructura

```
src/
├── main.jsx / App.jsx          # arranque de la app
├── styles/global.css           # variables de color, tipografías y reset
├── config/env.js               # lectura de variables de entorno
├── services/
│   ├── httpClient.js           # fetch + ApiError
│   ├── authService.js          # POST /auth/login y POST /auth/register
│   └── authStorage.js          # guarda token y usuario en localStorage
├── components/                 # UI reutilizable: Logo, Button, TextField, PasswordField, Divider, Icons
├── features/auth/
│   ├── components/             # AuthLayout, AuthHero, CardFan, PlayingCard, LoginForm, RegisterForm, GoogleButton
│   ├── hooks/                  # useLogin, useRegister (carga / error / resultado)
│   └── utils/                  # validaciones y mensajes de error
└── pages/
    ├── LoginPage/              # pantalla de inicio de sesión
    └── RegisterPage/           # pantalla de registro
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
