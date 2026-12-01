// Cliente HTTP mínimo basado en fetch.
// Lanza ApiError con el status HTTP y el cuerpo de error devuelto por el backend.

export class ApiError extends Error {
  constructor(message, { status = 0, code = null, body = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 = no hubo respuesta (error de red)
    this.code = code;
    this.body = body;
  }
}

/**
 * Petición HTTP genérica.
 * options.data:  cuerpo que se envía como JSON (opcional).
 * options.token: si se indica, se envía como "Authorization: Bearer <token>".
 * Devuelve el JSON de la respuesta, o null si no tiene cuerpo (p. ej. 204).
 */
export async function request(method, url, { data, token } = {}) {
  const headers = {};
  if (data !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: data !== undefined ? JSON.stringify(data) : undefined,
    });
  } catch (networkError) {
    throw new ApiError('No se pudo conectar con el servidor', { status: 0 });
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    // identity-auth-service responde { code, message }; lobby responde { status, error, mensaje, timestamp }
    throw new ApiError(body?.message || body?.mensaje || response.statusText, {
      status: response.status,
      code: body?.code ?? null,
      body,
    });
  }
  return body;
}

export const getJson = (url, options) => request('GET', url, options);
export const putJson = (url, data, options) => request('PUT', url, { ...options, data });
export const patchJson = (url, data, options) => request('PATCH', url, { ...options, data });
export const deleteRequest = (url, options) => request('DELETE', url, options);

/** POST con cuerpo JSON opcional (se mantiene la firma usada por authService). */
export function postJson(url, data, { token } = {}) {
  return request('POST', url, { data, token });
}