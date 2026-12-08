import { ADMIN_MENU_ITEMS } from "../config/menuItems";

const SUPER_ADMIN_USER_ID = 1;
export const ADMIN_ROLES = ["admin", "administrador"];
export const ADMIN_ROLE_ID = 1;
export const DASHBOARD_ROUTE = "/";

/**
 * `requiredPermission` may be a single permission or a list where any match is enough
 * (the sidebar uses lists to show a section if at least one of its pages is reachable).
 */
export function userHasPermission(user, requiredPermission) {
  if (!requiredPermission) return true;
  if (user?.id === SUPER_ADMIN_USER_ID) return true;
  const grantedPermissions = user?.permissions || [];
  if (Array.isArray(requiredPermission)) {
    return requiredPermission.some((permissionName) => grantedPermissions.includes(permissionName));
  }
  return grantedPermissions.includes(requiredPermission);
}

export function findFirstAllowedRoute(user) {
  const firstAllowedItem = ADMIN_MENU_ITEMS.find(
    (menuItem) => menuItem.to && menuItem.to !== DASHBOARD_ROUTE && userHasPermission(user, menuItem.permission),
  );
  return firstAllowedItem?.to || null;
}

/**
 * Some endpoints are guarded by role (not permission); this mirrors that check for the admin role.
 */
export function userIsAdminRole(user) {
  const role = (user?.role || "").toLowerCase();
  return ADMIN_ROLES.includes(role) || user?.role_id === ADMIN_ROLE_ID || user?.id === SUPER_ADMIN_USER_ID;
}
