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