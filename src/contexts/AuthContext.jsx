import { useCallback, useEffect, useMemo, useState } from "react";
import { authService } from "../services/authService";
import { AUTH_STORAGE_KEY, UNAUTHORIZED_EVENT } from "../services/apiClient";
import { AuthContext } from "./AuthSessionContext";

const decodeTokenPayload = (token) => {
  try {
    const payload = token.split(".")[1];
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(window.atob(normalized));
  } catch {
    return {};
  }
};

const normalizeSession = (response, remember) => {
  const accessToken = response?.accessToken || response?.token;
  if (!accessToken) {
    throw new Error("La API no devolvió un token de acceso.");
  }

  const claims = decodeTokenPayload(accessToken);
  const expiresAt =
    response.expiresAt ||
    (claims.exp ? new Date(claims.exp * 1000).toISOString() : null);
  const displayName =
    response.user?.displayName ||
    [claims.given_name, claims.family_name].filter(Boolean).join(" ") ||
    "Usuario MuniTrack";

  return {
    accessToken,
    expiresAt,
    mustChangePassword: Boolean(response.mustChangePassword),
    remember,
    user: response.user || {
      id: claims.sub || "",
      displayName,
      role: claims.role || "",
    },
  };
};

const readInitialSession = () => {
  const raw =
    window.localStorage.getItem(AUTH_STORAGE_KEY) ||
    window.sessionStorage.getItem(AUTH_STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    const session = JSON.parse(raw);
    if (session.expiresAt && new Date(session.expiresAt) <= new Date()) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(readInitialSession);

  const persistSession = useCallback((nextSession) => {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    const storage = nextSession.remember
      ? window.localStorage
      : window.sessionStorage;
    storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession));
    setSession(nextSession);
  }, []);

  const logout = useCallback(() => {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    setSession(null);
  }, []);

  const loginOperator = useCallback(
    async (credentials, remember, options) => {
      const response = await authService.loginOperator(credentials, options);
      const nextSession = normalizeSession(response, remember);
      persistSession(nextSession);
      return nextSession;
    },
    [persistSession]
  );

  const loginCitizen = useCallback(
    async (credentials, remember, options) => {
      const response = await authService.loginCitizen(credentials, options);
      const nextSession = normalizeSession(response, remember);
      persistSession(nextSession);
      return nextSession;
    },
    [persistSession]
  );

  const markPasswordChanged = useCallback(() => {
    if (!session) return;
    persistSession({ ...session, mustChangePassword: false });
  }, [persistSession, session]);

  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout);
  }, [logout]);

  useEffect(() => {
    if (!session?.expiresAt) return undefined;
    const remainingTime = new Date(session.expiresAt).getTime() - Date.now();
    if (remainingTime <= 0) {
      logout();
      return undefined;
    }
    const timer = window.setTimeout(logout, remainingTime);
    return () => window.clearTimeout(timer);
  }, [logout, session?.expiresAt]);

  const value = useMemo(
    () => ({
      session,
      user: session?.user || null,
      role: session?.user?.role || null,
      isAuthenticated: Boolean(session?.accessToken),
      loginOperator,
      loginCitizen,
      logout,
      markPasswordChanged,
    }),
    [session, loginOperator, loginCitizen, logout, markPasswordChanged]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
