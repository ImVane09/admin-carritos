import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { createEcho } from '../services/echoService';
import { getApiErrorMessage } from '../utils/apiError';
import { ADMIN_ROLES, ADMIN_ROLE_ID } from '../utils/permissions';
import { SESSION_REVOKED_EVENT_NAME, USER_CHANNEL_PREFIX, LOGIN_PATH } from '../config/sessionConstants';
import { storeSessionNotice } from '../utils/sessionNotice';
import { loginRequest, meRequest, refreshRequest } from '../services/authService';

const AuthContext = createContext(null);

const TOKEN_REFRESH_THRESHOLD_MS = 10 * 60 * 1000;
const TOKEN_REFRESH_CHECK_INTERVAL_MS = 60 * 1000;

function clearStoredSession() {
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_user');
}

function normalizeAuthPayload(payload, fallbackToken = null) {
  const token = payload?.token || payload?.access_token || fallbackToken;
  const userSource = payload?.user || payload;
  // The token lives only in localStorage: keeping it out of `user` lets a token refresh leave the
  // user object untouched, so consumers (and the shared Echo connection) do not restart.
  const { token: ignoredEmbeddedToken, ...userWithoutToken } = userSource;
  return { user: userWithoutToken, token };
}

function isPanelUser(user) {
  const role = (user.role || '').toLowerCase();
  const hasPermissions = Array.isArray(user.permissions) && user.permissions.length > 0;
  return ADMIN_ROLES.includes(role) || user.role_id === ADMIN_ROLE_ID || hasPermissions;
}

// shortcut: JSON comparison is enough for the small /me payload; switch to a field-wise compare if it grows.
function keepSameUserIfUnchanged(previousUser, nextUser) {
  return JSON.stringify(previousUser) === JSON.stringify(nextUser) ? previousUser : nextUser;
}

function getTokenExpiration(token) {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [echo, setEcho] = useState(null);
  const isAuthenticated = Boolean(user);

  // One realtime connection per session, shared by every consumer through the context.
  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const echoInstance = createEcho();
    setEcho(echoInstance);
    return () => {
      echoInstance.disconnect();
      setEcho(null);
    };
  }, [isAuthenticated]);

  const userId = user?.id;
  // The server pushes SessionRevoked when this very account or its assignment is deactivated.
  useEffect(() => {
    if (!echo || !userId) return undefined;
    const channelName = `${USER_CHANNEL_PREFIX}${userId}`;
    const channel = echo.private(channelName);
    const handleSessionRevoked = (payload) => {
      storeSessionNotice(payload?.message);
      clearStoredSession();
      setUser(null);
      window.location.href = LOGIN_PATH;
    };
    channel.listen(SESSION_REVOKED_EVENT_NAME, handleSessionRevoked);
    return () => {
      channel.stopListening(SESSION_REVOKED_EVENT_NAME, handleSessionRevoked);
      echo.leave(channelName);
    };
  }, [echo, userId]);

  useEffect(() => {
    const readCachedUser = () => {
      try {
        const parsedUser = JSON.parse(localStorage.getItem('admin_user'));
        return parsedUser && isPanelUser(parsedUser) ? parsedUser : null;
      } catch (error) {
        console.error('Usuario en caché inválido, se descarta la sesión:', error);
        return null;
      }
    };

    const bootstrap = async () => {
      const token = localStorage.getItem('admin_token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const normalized = normalizeAuthPayload(await meRequest(), token);
        if (isPanelUser(normalized.user)) {
          setUser(normalized.user);
          localStorage.setItem('admin_token', normalized.token);
          localStorage.setItem('admin_user', JSON.stringify(normalized.user));
        } else {
          console.warn('Acceso denegado: El usuario no tiene rol ni permisos suficientes.');
          clearStoredSession();
        }
      } catch (error) {
        console.error('Error al recuperar sesión durante el inicio:', error);
        if (error?.response?.status === 401) {
          clearStoredSession();
        } else {
          // Sin conexión con el servidor: se conserva la sesión en caché en lugar de expulsar al usuario.
          setUser(readCachedUser());
        }
      } finally {
        setLoading(false);
      }
    };

    bootstrap();
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const refreshIfNeeded = async () => {
      const token = localStorage.getItem('admin_token');
      const expiration = token && getTokenExpiration(token);
      if (!expiration || expiration - Date.now() > TOKEN_REFRESH_THRESHOLD_MS) return;

      try {
        const normalized = normalizeAuthPayload(await refreshRequest(), token);
        setUser((previousUser) => keepSameUserIfUnchanged(previousUser, normalized.user));
        localStorage.setItem('admin_token', normalized.token);
        localStorage.setItem('admin_user', JSON.stringify(normalized.user));
      } catch (error) {
        console.error('Error al refrescar el token:', error);
        if (error?.response?.status === 401) {
          clearStoredSession();
          setUser(null);
        }
      }
    };

    const interval = window.setInterval(refreshIfNeeded, TOKEN_REFRESH_CHECK_INTERVAL_MS);
    refreshIfNeeded();
    return () => window.clearInterval(interval);
  }, [isAuthenticated]);

  const login = async (email, password) => {
    try {
      const data = await loginRequest({ email, password });
      const normalized = normalizeAuthPayload(data);

      if (!normalized.token) {
        throw new Error('No se recibió el token de autenticación');
      }

      if (!isPanelUser(normalized.user)) {
        throw new Error('Acceso denegado. Este panel requiere rol de administrador o permisos específicos asignados.');
      }

      setUser(normalized.user);
      localStorage.setItem('admin_token', normalized.token);
      localStorage.setItem('admin_user', JSON.stringify(normalized.user));

      return { success: true, user: normalized.user };
    } catch (error) {
      clearStoredSession();
      setUser(null);
      return { success: false, error: getApiErrorMessage(error, error?.message || 'Error de autenticacion') };
    }
  };

  const logout = () => {
    clearStoredSession();
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, echo, login, logout }), [user, loading, echo]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider.');
  return ctx;
}
