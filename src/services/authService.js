import { IDENTITY_API_URL } from '../config/env.js';
import { postJson } from './httpClient.js';

/**
 * Login local contra identity-auth-service.
 * Endpoint: POST /auth/login
 * Body:     { email, password }
 * 200:      { token, user: { userId, email, nickname, emailVerified, authMethods } }
 * 401:      { code: "INVALID_CREDENTIALS", message: "Invalid credentials" }
 */
export function login({ email, password }) {
  return postJson(`${IDENTITY_API_URL}/auth/login`, { email, password });
}

/**
 * Registro local contra identity-auth-service.
 * Endpoint: POST /auth/register
 * Body:     { email, password, nickname }
 * 201:      { token, user: { userId, email, nickname, emailVerified, authMethods }, recoveryCode }
 * 409:      { code: "EMAIL_ALREADY_IN_USE", message: "Email already in use" }
 */
export function register({ email, password, nickname }) {
  return postJson(`${IDENTITY_API_URL}/auth/register`, { email, password, nickname });
}

/**
 * Login con Google contra identity-auth-service.
 * Endpoint: POST /auth/google
 * Body:     { idToken }  (credencial que entrega Google Identity Services)
 * 200:      { token, user, needsPasswordSetup? }  (needsPasswordSetup: cuenta nueva creada solo con Google)
 * 401:      { code: "INVALID_GOOGLE_TOKEN", message }
 */
export function loginWithGoogle(idToken) {
  return postJson(`${IDENTITY_API_URL}/auth/google`, { idToken });
}

/**
 * Logout contra identity-auth-service (stateless: el servidor no guarda sesiones).
 * Endpoint: POST /auth/logout
 * Header:   Authorization: Bearer <token>
 * 200:      { ok: true }
 * 401:      { error: "Missing bearer token" } | { error: "Invalid or expired token" }
 */
export function logout(token) {
  return postJson(`${IDENTITY_API_URL}/auth/logout`, undefined, { token });
}