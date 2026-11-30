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

export async function postJson(url, data) {
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  } catch (networkError) {
    throw new ApiError('No se pudo conectar con el servidor', { status: 0 });
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    // identity-auth-service responde errores como { code, message }
    throw new ApiError(body?.message || response.statusText, {
      status: response.status,
      code: body?.code ?? null,
      body,
    });
  }
  return body;
}
