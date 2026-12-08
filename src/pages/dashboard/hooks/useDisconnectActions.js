import { useCallback } from "react";
import { approveDriverDisconnect, rejectDriverDisconnect } from "../../../services/adminService";
import { getApiErrorMessage } from "../../../utils/apiError";
import {
  DISCONNECT_DISMISSED_WINDOW_EVENT,
  DISCONNECT_STATUS,
  DISCONNECT_UPDATED_WINDOW_EVENT,
} from "../dashboardConstants";

function broadcastResolution(driverId, status) {
  window.dispatchEvent(new Event(DISCONNECT_DISMISSED_WINDOW_EVENT));
  window.dispatchEvent(new CustomEvent(DISCONNECT_UPDATED_WINDOW_EVENT, { detail: { driverId, status } }));
}

/**
 * The state update happens through the window event (shared with the layout notification and the
 * disconnects page), so every open view stays consistent after a resolution.
 */
export function useDisconnectActions({ toastRef }) {
  const resolveDisconnect = useCallback(async (driverId, status, sendResolution, failureMessage) => {
    try {
      await sendResolution(driverId);
      broadcastResolution(driverId, status);
    } catch (error) {
      console.error(`Error al resolver la desconexión del conductor ${driverId}:`, error);
      toastRef.current?.show({
        severity: "error",
        summary: "Error",
        detail: getApiErrorMessage(error, failureMessage),
      });
    }
  }, [toastRef]);

  const handleApproveDisconnect = useCallback(
    (driverId) =>
      resolveDisconnect(driverId, DISCONNECT_STATUS.APPROVED, approveDriverDisconnect, "No se pudo aprobar la desconexión."),
    [resolveDisconnect],
  );

  const handleRejectDisconnect = useCallback(
    (driverId) =>
      resolveDisconnect(driverId, DISCONNECT_STATUS.REJECTED, rejectDriverDisconnect, "No se pudo rechazar la desconexión."),
    [resolveDisconnect],
  );

  return { handleApproveDisconnect, handleRejectDisconnect };
}
