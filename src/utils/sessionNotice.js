import { SESSION_NOTICE_STORAGE_KEY } from '../config/sessionConstants';

// sessionStorage survives the full-page redirect to login, which a React state would not.
export function storeSessionNotice(message) {
  if (!message) return;
  try {
    sessionStorage.setItem(SESSION_NOTICE_STORAGE_KEY, message);
  } catch (error) {
    console.error('No se pudo guardar el aviso de sesión cerrada:', error);
  }
}

export function consumeSessionNotice() {
  try {
    const message = sessionStorage.getItem(SESSION_NOTICE_STORAGE_KEY);
    sessionStorage.removeItem(SESSION_NOTICE_STORAGE_KEY);
    return message || '';
  } catch (error) {
    console.error('No se pudo leer el aviso de sesión cerrada:', error);
    return '';
  }
}
