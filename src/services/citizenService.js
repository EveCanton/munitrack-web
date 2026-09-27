import { apiRequest, createCrudService } from "./apiClient";

const crud = createCrudService("/api/citizens");

export const citizenService = {
  ...crud,
  resetPassword: (dni, { signal } = {}) =>
    apiRequest(`/api/citizens/${encodeURIComponent(dni)}/reset-password`, {
      method: "POST",
      signal,
    }),
  getMe: ({ signal } = {}) => apiRequest("/api/citizens/me", { signal }),
  getMyIncidents: ({ signal } = {}) =>
    apiRequest("/api/citizens/me/incidents", { signal }),
  getMyIncident: (id, { signal } = {}) =>
    apiRequest(`/api/citizens/me/incidents/${encodeURIComponent(id)}`, { signal }),
};
