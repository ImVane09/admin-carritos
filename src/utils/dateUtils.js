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

const MEDIUM_DATE_OPTIONS = Object.freeze({ dateStyle: "medium" });

const MEDIUM_DATE_SHORT_TIME_OPTIONS = Object.freeze({ dateStyle: "medium", timeStyle: "short" });

const SHORT_MONTH_DATE_OPTIONS = Object.freeze({
  day: "numeric",
  month: "short",
  year: "numeric",
});

const TIME_WITH_SECONDS_OPTIONS = Object.freeze({
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit",
});

const LONG_WEEKDAY_DATE_OPTIONS = Object.freeze({
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const DAY_MONTH_OPTIONS = Object.freeze({ day: "2-digit", month: "2-digit" });

// Backend sends YYYY-MM-DD, which JS parses as UTC midnight; formatting in local time shifts it a day back.
const UTC_TIME_ZONE = "UTC";

function formatSafely(rawDateValue, fallbackText, formatParsedDate) {
  if (!rawDateValue) {
    return fallbackText;
  }

  const parsedDate = new Date(rawDateValue);
  if (Number.isNaN(parsedDate.getTime())) {
    return fallbackText;
  }

  return formatParsedDate(parsedDate);
}

/**
 * Formatea una fecha y hora completa en formato legible en español.
 * Valida fechas inválidas para prevenir errores de renderizado.
 */
export function formatDateTime(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  return formatSafely(rawDateValue, fallbackText, (parsedDate) =>
    parsedDate.toLocaleString(SPANISH_LOCALE, DEFAULT_DATE_TIME_OPTIONS));
}

/**
 * Formatea únicamente la porción de fecha (DD/MM/YYYY).
 */
export function formatDateOnly(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  return formatSafely(rawDateValue, fallbackText, (parsedDate) =>
    parsedDate.toLocaleDateString(SPANISH_LOCALE, DEFAULT_DATE_ONLY_OPTIONS));
}

/**
 * Formatea únicamente la porción de tiempo (HH:mm).
 */
export function formatTimeOnly(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  return formatSafely(rawDateValue, fallbackText, (parsedDate) =>
    parsedDate.toLocaleTimeString(SPANISH_LOCALE, DEFAULT_TIME_ONLY_OPTIONS));
}

export function formatTimeWithSeconds(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  return formatSafely(rawDateValue, fallbackText, (parsedDate) =>
    parsedDate.toLocaleTimeString(SPANISH_LOCALE, TIME_WITH_SECONDS_OPTIONS));
}

export function formatDateMedium(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  return formatSafely(rawDateValue, fallbackText, (parsedDate) =>
    parsedDate.toLocaleDateString(SPANISH_LOCALE, MEDIUM_DATE_OPTIONS));
}

export function formatDateTimeMedium(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  return formatSafely(rawDateValue, fallbackText, (parsedDate) =>
    parsedDate.toLocaleString(SPANISH_LOCALE, MEDIUM_DATE_SHORT_TIME_OPTIONS));
}

export function formatDateShortMonth(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  return formatSafely(rawDateValue, fallbackText, (parsedDate) =>
    parsedDate.toLocaleDateString(SPANISH_LOCALE, SHORT_MONTH_DATE_OPTIONS));
}

export function formatDateLongWeekday(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  return formatSafely(rawDateValue, fallbackText, (parsedDate) =>
    parsedDate.toLocaleDateString(SPANISH_LOCALE, LONG_WEEKDAY_DATE_OPTIONS));
}

/**
 * Formatea una fecha YYYY-MM-DD del backend como DD/MM sin desplazarla por la zona horaria local.
 */
export function formatUtcDayMonth(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  return formatSafely(rawDateValue, fallbackText, (parsedDate) =>
    parsedDate.toLocaleDateString(SPANISH_LOCALE, { ...DAY_MONTH_OPTIONS, timeZone: UTC_TIME_ZONE }));
}

/**
 * Formatea una fecha YYYY-MM-DD del backend como DD/MM/YYYY sin desplazarla por la zona horaria local.
 */
export function formatUtcDateOnly(rawDateValue, fallbackText = DEFAULT_FALLBACK_TEXT) {
  return formatSafely(rawDateValue, fallbackText, (parsedDate) =>
    parsedDate.toLocaleDateString(SPANISH_LOCALE, { ...DEFAULT_DATE_ONLY_OPTIONS, timeZone: UTC_TIME_ZONE }));
}

/**
 * Alias de compatibilidad con vistas existentes que esperan formatDate.
 */
export const formatDate = formatDateTime;
