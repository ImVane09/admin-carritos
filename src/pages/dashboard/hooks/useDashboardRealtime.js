import { useEffect } from "react";
import {
  CHANNELS,
  CHANNEL_EVENTS,
  DISCONNECT_UPDATED_WINDOW_EVENT,
} from "../dashboardConstants";

function subscribe(echo, channelName, eventName, listener) {
  const channel = echo.private(channelName);
  channel.listen(eventName, listener);
  return () => {
    channel.stopListening(eventName, listener);
    // admin.notifications is shared with the layout, so only its listener is removed, never the channel.
    if (channelName !== CHANNELS.ADMIN_NOTIFICATIONS) echo.leave(channelName);
  };
}

function subscribeToLiveChannels(echo, actions) {
  return [
    subscribe(echo, CHANNELS.LIVE_TRACKING, CHANNEL_EVENTS.DRIVER_LOCATION, (event) =>
      actions.applyDriverLocation(event)),
    subscribe(echo, CHANNELS.STATS, CHANNEL_EVENTS.STATS_UPDATED, (event) =>
      actions.applyStatsUpdate(event.stats)),
    subscribe(echo, CHANNELS.DRIVERS_LIVE, CHANNEL_EVENTS.DRIVER_OFFLINE, (event) =>
      actions.markDriverOffline(event.driver_id)),
  ];
}

/**
 * Listeners only: the Echo connection itself is shared through AuthContext, so token refreshes or
 * page re-renders never reconnect the socket.
 */
export function useDashboardRealtime({ echo, canManageDisconnects, actions }) {
  useEffect(() => {
    if (!echo) return undefined;

    let unsubscribers = [];
    try {
      unsubscribers = subscribeToLiveChannels(echo, actions);
      if (canManageDisconnects) {
        unsubscribers.push(
          subscribe(echo, CHANNELS.ADMIN_NOTIFICATIONS, CHANNEL_EVENTS.DISCONNECT_REQUESTED, actions.addDisconnectRequest),
        );
      }
    } catch (error) {
      console.error("Error al inicializar la conexión de WebSockets:", error);
    }

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe());
  }, [echo, canManageDisconnects, actions]);

  useEffect(() => {
    const handleDisconnectUpdated = (event) => {
      const { driverId, status } = event.detail || {};
      if (driverId) actions.resolveDisconnect(driverId, status);
    };
    window.addEventListener(DISCONNECT_UPDATED_WINDOW_EVENT, handleDisconnectUpdated);
    return () => window.removeEventListener(DISCONNECT_UPDATED_WINDOW_EVENT, handleDisconnectUpdated);
  }, [actions]);
}
