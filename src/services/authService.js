import { apiRequest } from "./apiClient";

export const authService = {
  loginOperator: (credentials, { signal } = {}) =>
    apiRequest("/api/auth/operators/login", {
      method: "POST",
      body: credentials,
      signal,
      skipAuth: true,
    }),
  loginCitizen: (credentials, { signal } = {}) =>
    apiRequest("/api/auth/citizens/login", {
      method: "POST",
      body: credentials,
      signal,
      skipAuth: true,
    }),
  changeCitizenPassword: (passwords, { signal } = {}) =>
    apiRequest("/api/auth/citizens/change-password", {
      method: "POST",
      body: passwords,
      signal,
    }),
};
