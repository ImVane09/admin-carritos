import axios from 'axios';
import {
  HTTP_STATUS_FORBIDDEN,
  HTTP_STATUS_UNAUTHORIZED,
  LOGIN_PATH,
  SESSION_REVOKED_CODES,
} from './sessionConstants';
import { storeSessionNotice } from '../utils/sessionNotice';

// Obtener la URL de la API del entorno o usar localhost por defecto
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 10000, // 10 segundos
});

// --- Deduplicación de peticiones concurrentes GET ---
const pendingRequests = new Map();
const originalGet = api.get;

api.get = function (url, config) {
  const key = `${url}_${JSON.stringify(config?.params || {})}`;
  if (pendingRequests.has(key)) {
    return pendingRequests.get(key);
  }
  const promise = originalGet.call(this, url, config)
    .finally(() => {
      pendingRequests.delete(key);
    });
  pendingRequests.set(key, promise);
  return promise;
};

// Interceptor de Peticiones: Adjuntar token Bearer de forma automática
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

function isSessionRevokedResponse(response) {
  return (
    response?.status === HTTP_STATUS_FORBIDDEN &&
    Object.values(SESSION_REVOKED_CODES).includes(response.data?.code)
  );
}

// Interceptor de Respuestas: 401 (token vencido) o 403 con código de cuenta/asignación desactivada
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const response = error.response;
    const isUnauthorized = response?.status === HTTP_STATUS_UNAUTHORIZED;
    if (isUnauthorized || isSessionRevokedResponse(response)) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      const isLoginRequest = error.config && error.config.url && error.config.url.includes('/login');
      if (typeof window !== 'undefined' && !isLoginRequest) {
        if (!isUnauthorized) storeSessionNotice(response.data?.message || response.data?.error);
        window.location.href = LOGIN_PATH;
      }
    }
    return Promise.reject(error);
  }
);
