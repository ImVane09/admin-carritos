/**
 * Utilidades para formateo uniforme de fechas y horas en toda la interfaz administrativa.
 */

const DEFAULT_FALLBACK_TEXT = "—";
const SPANISH_LOCALE = "es-ES";

const DEFAULT_DATE_TIME_OPTIONS = Object.freeze({
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

const DEFAULT_DATE_ONLY_OPTIONS = Object.freeze({
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const DEFAULT_TIME_ONLY_OPTIONS = Object.freeze({
  hour: "2-digit",
  minute: "2-digit",
});

/**
 * Formatea una fecha y hora completa en formato legible en español.
 * Valida fechas inválidas para prevenir errores de renderizado.
 */
export function formatDateTime(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  if (!rawDateValue) {
    return fallbackText;
  }

  const parsedDate = new Date(rawDateValue);
  if (Number.isNaN(parsedDate.getTime())) {
    return fallbackText;
  }

  return parsedDate.toLocaleString(SPANISH_LOCALE, DEFAULT_DATE_TIME_OPTIONS);
}

/**
 * Formatea únicamente la porción de fecha (DD/MM/YYYY).
 */
export function formatDateOnly(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  if (!rawDateValue) {
    return fallbackText;
  }

  const parsedDate = new Date(rawDateValue);
  if (Number.isNaN(parsedDate.getTime())) {
    return fallbackText;
  }

  return parsedDate.toLocaleDateString(SPANISH_LOCALE, DEFAULT_DATE_ONLY_OPTIONS);
}

/**
 * Formatea únicamente la porción de tiempo (HH:mm).
 */
export function formatTimeOnly(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  if (!rawDateValue) {
    return fallbackText;
  }

  const parsedDate = new Date(rawDateValue);
  if (Number.isNaN(parsedDate.getTime())) {
    return fallbackText;
  }

  return parsedDate.toLocaleTimeString(SPANISH_LOCALE, DEFAULT_TIME_ONLY_OPTIONS);
}

/**
 * Alias de compatibilidad con vistas existentes que esperan formatDate.
 */
export const formatDate = formatDateTime;
