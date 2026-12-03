const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5216").replace(/\/$/, "");

export const AUTH_STORAGE_KEY = "munitrack-auth";
export const UNAUTHORIZED_EVENT = "munitrack:unauthorized";

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

const readStoredSession = () => {
  const rawSession =
    window.localStorage.getItem(AUTH_STORAGE_KEY) ||
    window.sessionStorage.getItem(AUTH_STORAGE_KEY);

  if (!rawSession) {
    return null;
  }

  try {
    return JSON.parse(rawSession);
  } catch {
    return null;
  }
};

const parseResponse = async (response) => {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json") || contentType.includes("+json")) {
    return response.json();
  }

  const text = await response.text();
  return text || null;
};

const getErrorMessage = (status, body) => {
  if (typeof body === "string" && body.trim()) {
    return body;
  }

  if (body?.message) {
    return body.message;
  }

  if (body?.title === "One or more validation errors occurred.") {
    return "Revisá los datos ingresados e intentá nuevamente.";
  }

  if (body?.title) {
    return body.title;
  }

  const messages = {
    400: "La información enviada no es válida.",
    401: "La sesión no es válida o venció.",
    403: "No tenés permisos para realizar esta acción.",
    404: "No se encontró el recurso solicitado.",
    409: "Ya existe un registro con esos datos.",
  };

  return messages[status] || "No se pudo completar la solicitud.";
};

export const apiRequest = async (
  path,
  { method = "GET", body, signal, headers = {}, skipAuth = false } = {}
) => {
  const session = readStoredSession();
  const requestHeaders = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (!skipAuth && session?.accessToken) {
    requestHeaders.Authorization = `Bearer ${session.accessToken}`;
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }

    throw new ApiError(
      "No se pudo conectar con la API. Verificá que el servidor esté disponible.",
      0
    );
  }

  const responseBody = await parseResponse(response);

  if (!response.ok) {
    if (response.status === 401 && !skipAuth) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    throw new ApiError(
      getErrorMessage(response.status, responseBody),
      response.status,
      responseBody
    );
  }

  return responseBody;
};

export const createCrudService = (resourcePath) => ({
  getAll: ({ signal } = {}) => apiRequest(resourcePath, { signal }),
  getById: (id, { signal } = {}) =>
    apiRequest(`${resourcePath}/${encodeURIComponent(id)}`, { signal }),
  create: (data, { signal } = {}) =>
    apiRequest(resourcePath, { method: "POST", body: data, signal }),
  update: (id, data, { signal } = {}) =>
    apiRequest(`${resourcePath}/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: data,
      signal,
    }),
  remove: (id, { signal } = {}) =>
    apiRequest(`${resourcePath}/${encodeURIComponent(id)}`, {
      method: "DELETE",
      signal,
    }),
});
