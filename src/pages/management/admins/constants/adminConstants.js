/**
 * Constantes de configuración y dominio para el módulo de administración de usuarios administradores.
 */

export const PERMISSION_LABELS = Object.freeze({
  view_dashboard: "Ver Dashboard",
  view_driver_reports: "Ver Reportes de Conductores",
  view_route_reports: "Ver Reportes de Rutas",
  view_passenger_reports: "Ver Reportes de Pasajeros",
  manage_users: "Gestionar Usuarios",
  manage_admins: "Gestionar Administradores",
  manage_vehicles: "Gestionar Vehículos",
  manage_destinations: "Gestionar Destinos",
  view_history: "Ver Historial de Viajes",
  manage_shifts: "Gestionar Horarios",
  manage_assignments: "Gestionar Asignaciones",
  manage_events: "Gestionar Eventos",
  manage_disconnects: "Gestionar Desconexiones",
  view_audit_log: "Ver Auditoría",
});

export const DEFAULT_CREATE_FORM_STATE = {
  name: "",
  email: "",
  password: "",
  is_active: true,
  permissions: [],
};

export const DEFAULT_EDIT_FORM_STATE = {
  id: null,
  name: "",
  email: "",
  password: "",
  is_active: true,
  permissions: [],
};

export const ADMIN_STATUS_FILTER = Object.freeze({
  ALL: "all",
  ACTIVE: "active",
  INACTIVE: "inactive",
  DELETED: "deleted",
});

export const STATUS_FILTER_OPTIONS = Object.freeze([
  Object.freeze({ label: "Todos", value: ADMIN_STATUS_FILTER.ALL }),
  Object.freeze({ label: "Activos", value: ADMIN_STATUS_FILTER.ACTIVE }),
  Object.freeze({ label: "Inactivos", value: ADMIN_STATUS_FILTER.INACTIVE }),
  Object.freeze({ label: "Eliminados", value: ADMIN_STATUS_FILTER.DELETED }),
]);

export const ADMIN_PAGINATION_CONFIG = Object.freeze({
  DEFAULT_PAGE: 1,
  DEFAULT_PAGE_SIZE: 10,
});

export const SEARCH_DEBOUNCE_DELAY_MS = 500;

export const MIN_PASSWORD_LENGTH = 8;

export const TOAST_SEVERITY = Object.freeze({
  SUCCESS: "success",
  WARN: "warn",
  ERROR: "error",
  INFO: "info",
});

export const DEFAULT_STATS = Object.freeze({
  total: 0,
  inactive: 0,
  deleted: 0,
});
