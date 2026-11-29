import {
  fetchAllDrivers,
  fetchDashboardStats,
  fetchDisconnectRequests,
  fetchDrivers,
  fetchShifts,
} from "../../services/adminService";
import { userHasPermission, userIsAdminRole } from "../../utils/permissions";
import {
  DISCONNECT_STATUS,
  PERMISSION_MANAGE_DISCONNECTS,
  PERMISSION_MANAGE_SHIFTS,
} from "./dashboardConstants";

const ACTIVE_SHIFTS_FILTER = Object.freeze({ status: "active" });
// Pending requests are read from the database, not inferred from the online drivers: a driver whose location
// expired (or who is offline) would otherwise make a still-pending request vanish from the dashboard.
const PENDING_DISCONNECTS_FILTER = Object.freeze({ status: DISCONNECT_STATUS.PENDING, per_page: 100 });

// Each endpoint has its own guard on the backend (`/users/drivers` needs the admin role, `/shifts` needs
// manage_shifts), so requesting one the user cannot access would only produce a 403.
const DASHBOARD_REQUESTS = [
  { key: "stats", label: "las estadísticas", isAllowed: () => true, load: fetchDashboardStats },
  { key: "drivers", label: "los conductores en línea", isAllowed: userIsAdminRole, load: fetchDrivers },
  { key: "allDrivers", label: "la lista de conductores", isAllowed: () => true, load: fetchAllDrivers },
  {
    key: "shifts",
    label: "los horarios",
    isAllowed: (user) => userHasPermission(user, PERMISSION_MANAGE_SHIFTS),
    load: () => fetchShifts(ACTIVE_SHIFTS_FILTER),
  },
  {
    key: "disconnectRequests",
    label: "las solicitudes de desconexión",
    isAllowed: (user) => userIsAdminRole(user) && userHasPermission(user, PERMISSION_MANAGE_DISCONNECTS),
    load: () => fetchDisconnectRequests(PENDING_DISCONNECTS_FILTER),
  },
];

/**
 * Runs every endpoint the user may call independently, so one failure never blanks the others.
 */
export async function loadDashboardResults(user) {
  const allowedRequests = DASHBOARD_REQUESTS.filter((request) => request.isAllowed(user));
  const settledResults = await Promise.allSettled(allowedRequests.map((request) => request.load()));

  const values = {};
  const failures = [];
  settledResults.forEach((settledResult, requestIndex) => {
    const request = allowedRequests[requestIndex];
    if (settledResult.status === "fulfilled") {
      values[request.key] = settledResult.value;
      return;
    }
    console.error(`Error al cargar ${request.label} del dashboard:`, settledResult.reason);
    failures.push({ label: request.label, error: settledResult.reason });
  });

  return { values, failures };
}
