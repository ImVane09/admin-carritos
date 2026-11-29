export const CAMPUS_CENTER = [-0.9525, -80.745];

export const PERMISSION_MANAGE_SHIFTS = "manage_shifts";
export const PERMISSION_MANAGE_DISCONNECTS = "manage_disconnects";

export const CONDUCTOR_ROLE_ID = 3;
export const CONDUCTOR_ROLE_NAME = "conductor";

export const DISCONNECT_STATUS = Object.freeze({ PENDING: "pending", APPROVED: "approved", REJECTED: "rejected" });

export const DISCONNECT_UPDATED_WINDOW_EVENT = "disconnect-request-updated";
export const DISCONNECT_DISMISSED_WINDOW_EVENT = "disconnect-notification-dismissed";

export const CHANNELS = Object.freeze({
  LIVE_TRACKING: "admin.live_tracking",
  STATS: "dashboard.stats",
  DRIVERS_LIVE: "drivers.live",
  ADMIN_NOTIFICATIONS: "admin.notifications",
});

export const CHANNEL_EVENTS = Object.freeze({
  DRIVER_LOCATION: ".DriverGlobalLocationUpdated",
  STATS_UPDATED: ".DashboardStatsUpdated",
  DRIVER_OFFLINE: ".DriverOffline",
  DISCONNECT_REQUESTED: ".driver.disconnect.requested",
});

export const INITIAL_DASHBOARD_STATS = Object.freeze({
  users: 0,
  drivers: 0,
  trips: 0,
  active: 0,
  completed: 0,
  destinations: 0,
  complaints: 0,
  pending_complaints: 0,
});
