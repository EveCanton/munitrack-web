export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5216").replace(/\/$/, ""); //elimina la última barra

export const AUTH_STORAGE_KEY = "munitrack-auth";
export const UNAUTHORIZED_EVENT = "munitrack:unauthorized";
// clave con la que se guarda la sesión del usuario en el almacenamiento del navegador
// nombre de un evento personalizado que se dispara cuando el servidor devuelve un error 401 (no autorizado).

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
// recupera la sesión almacenada en el navegador
// localStorage: mantiene los datos incluso si cerrás el navegador.
// sessionStorage: mantiene los datos durante la sesión de esa pestaña.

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

// transforma los datos del body en mensajes para el cliente
// retorna según lo que obtuvo en la respuesta

export const getApiHeaders = () => {
  const session = readStoredSession();
  const headers = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (session?.accessToken) {
    headers.Authorization = `Bearer ${session.accessToken}`;
  }
  return headers;
};


//prepara los encabezados (headers) que se envían en las solicitudes HTTP. Accept, content-type y el bearer.

export const checkApiResponse = (response, responseBody) => {
  if (!response.ok) {
    if (response.status === 401) {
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
// chequea que no haya error, sino lanza un mensaje con un evento para que otra parte lo escuche


//archivo para comunicarme con el servidor