/**
 * Constantes y configuraciones del módulo de historial de viajes.
 */

export const TRIP_STATE_IDS = Object.freeze({
  REQUESTED: 1,
  ACCEPTED: 2,
  COMPLETED: 3,
  IN_PROGRESS: 4,
  CANCELLED: 5,
  EXPIRED: 6,
});

export const TRIP_STATUS_FILTER_OPTIONS = Object.freeze([
  Object.freeze({ label: "Todos", value: "all" }),
  Object.freeze({ label: "Solicitado", value: "SOLICITADO" }),
  Object.freeze({ label: "Aceptado", value: "ACEPTADO" }),
  Object.freeze({ label: "Terminado", value: "TERMINADO" }),
  Object.freeze({ label: "En curso", value: "INICIADO" }),
  Object.freeze({ label: "Cancelado", value: "CANCELADO" }),
  Object.freeze({ label: "Solicitud expirada", value: "EXPIRADO" }),
]);

export const PASSENGER_STATUS_LABELS = Object.freeze({
  requested: "Solicitado",
  accepted: "Aceptado",
  boarded: "Abordó",
  in_progress: "En viaje",
  picked_up: "Recogido",
  dropped_off: "Finalizó viaje",
  completed: "Completado",
  cancelled: "Cancelado",
  rejected: "Rechazado",
});

export const TRIP_STATUS_BADGE_CONFIG = Object.freeze({
  [TRIP_STATE_IDS.REQUESTED]: Object.freeze({
    backgroundColor: "#e3f2fd",
    color: "#1565c0",
    borderLeft: "3px solid #1565c0",
    icon: "pi pi-clock",
    defaultName: "Solicitado",
  }),
  [TRIP_STATE_IDS.ACCEPTED]: Object.freeze({
    backgroundColor: "#e0f7fa",
    color: "#00838f",
    borderLeft: "3px solid #00838f",
    icon: "pi pi-check",
    defaultName: "Aceptado",
  }),
  [TRIP_STATE_IDS.COMPLETED]: Object.freeze({
    backgroundColor: "#e8f5e9",
    color: "#2e7d32",
    borderLeft: "3px solid #2e7d32",
    icon: "pi pi-check-circle",
    defaultName: "Finalizado",
  }),
  [TRIP_STATE_IDS.IN_PROGRESS]: Object.freeze({
    backgroundColor: "#fff3e0",
    color: "#ef6c00",
    borderLeft: "3px solid #ef6c00",
    icon: "pi pi-car",
    defaultName: "Iniciado",
  }),
  [TRIP_STATE_IDS.CANCELLED]: Object.freeze({
    backgroundColor: "#ffebee",
    color: "#c62828",
    borderLeft: "3px solid #c62828",
    icon: "pi pi-times-circle",
    defaultName: "Cancelado",
  }),
  [TRIP_STATE_IDS.EXPIRED]: Object.freeze({
    backgroundColor: "#f3e5f5",
    color: "#6a1b9a",
    borderLeft: "3px solid #6a1b9a",
    icon: "pi pi-hourglass",
    defaultName: "Solicitud expirada",
    // The server sends the raw state name ("EXPIRADO"); this state is shown with its friendly label instead.
    overridesServerName: true,
  }),
  DEFAULT: Object.freeze({
    backgroundColor: "#f5f5f5",
    color: "#666666",
    borderLeft: "3px solid #666666",
    icon: null,
    defaultName: "Desconocido",
  }),
});

export const TRIP_PAGINATION_CONFIG = Object.freeze({
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
});

export const DEFAULT_TRIP_STATS = Object.freeze({
  terminados: 0,
  cancelados: 0,
  total: 0,
});

/**
 * Traduce el código de estado del pasajero a su etiqueta legible.
 */
export function translatePassengerStatus(rawStatusString) {
  if (!rawStatusString) {
    return "Sin estado";
  }
  const normalizedStatus = String(rawStatusString).toLowerCase();
  return PASSENGER_STATUS_LABELS[normalizedStatus] || rawStatusString;
}
