import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fetchDestinations } from "../../../services/adminService";
import { getApiErrorMessage } from "../../../utils/apiError";
import { userHasPermission } from "../../../utils/permissions";
import { loadDashboardResults } from "../dashboardRequests";
import {
  CONDUCTOR_ROLE_ID,
  CONDUCTOR_ROLE_NAME,
  DISCONNECT_STATUS,
  INITIAL_DASHBOARD_STATS,
  PERMISSION_MANAGE_DISCONNECTS,
} from "../dashboardConstants";

function isConductor(userRecord) {
  return (
    userRecord.rol?.rol_name === CONDUCTOR_ROLE_NAME ||
    userRecord.rol_id === CONDUCTOR_ROLE_ID ||
    userRecord.role === CONDUCTOR_ROLE_NAME
  );
}

function mergeDisconnectRequests(previousRequests, incomingRequests) {
  const knownDriverIds = new Set(previousRequests.map((request) => request.driverId));
  const newRequests = incomingRequests.filter((request) => !knownDriverIds.has(request.driverId));
  return newRequests.length === 0 ? previousRequests : [...previousRequests, ...newRequests];
}

function buildPendingRequestsFromRows(disconnectPage) {
  const requestRows = Array.isArray(disconnectPage) ? disconnectPage : disconnectPage?.data || [];
  return requestRows.map((requestRow) => ({
    driverId: requestRow.driver_id,
    driverName: requestRow.driver?.name || `Conductor ${requestRow.driver_id}`,
    reason: requestRow.reason,
    timestamp: requestRow.created_at,
  }));
}

function buildLiveDriver(event, isInEvent) {
  return {
    id: event.driver_id,
    name: event.name || `Conductor ${event.driver_id}`,
    latitude: parseFloat(event.latitude),
    longitude: parseFloat(event.longitude),
    location_updated_at: event.timestamp || new Date().toISOString(),
    is_online: true,
    vehicle: event.vehicle,
    is_in_event: isInEvent,
  };
}

function applyLocationToDrivers(previousDrivers, event, isInEvent) {
  const liveDriver = buildLiveDriver(event, isInEvent);
  const driverExists = previousDrivers.some((driver) => driver.id === event.driver_id);
  if (!driverExists) return [...previousDrivers, liveDriver];

  return previousDrivers.map((driver) =>
    driver.id === event.driver_id
      ? {
          ...driver,
          latitude: liveDriver.latitude,
          longitude: liveDriver.longitude,
          location_updated_at: liveDriver.location_updated_at,
          is_online: true,
          is_in_event: isInEvent,
        }
      : driver,
  );
}

export function useDashboardData({ user, toastRef }) {
  const [statsLoading, setStatsLoading] = useState(true);
  const [stats, setStats] = useState(INITIAL_DASHBOARD_STATS);
  const [drivers, setDrivers] = useState([]);
  const [allDrivers, setAllDrivers] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [approvedDisconnects, setApprovedDisconnects] = useState(new Set());
  const [disconnectRequests, setDisconnectRequests] = useState([]);
  const [cancellations, setCancellations] = useState([]);
  const [waitTimes, setWaitTimes] = useState([]);
  const [lastUpdate, setLastUpdate] = useState(null);
  const canManageDisconnects = userHasPermission(user, PERMISSION_MANAGE_DISCONNECTS);
  const latestLoadIdRef = useRef(0);

  const showLoadError = useCallback((error, fallbackMessage) => {
    toastRef.current?.show({
      severity: "error",
      summary: "Error",
      detail: getApiErrorMessage(error, fallbackMessage),
    });
  }, [toastRef]);

  const applyStatsPayload = useCallback((statsPayload) => {
    setStats(statsPayload);
    setCancellations(statsPayload.cancellations || []);
    setWaitTimes(statsPayload.wait_times || []);
    setApprovedDisconnects(new Set(statsPayload.approved_disconnects || []));
  }, []);

  const applyLoadedValues = useCallback((values) => {
    if (values.stats) applyStatsPayload(values.stats);
    if (values.drivers) setDrivers(values.drivers);
    // The database is the source of truth: it replaces the list so resolved or cancelled requests disappear.
    if (values.disconnectRequests && canManageDisconnects) {
      setDisconnectRequests(buildPendingRequestsFromRows(values.disconnectRequests));
    }
    if (values.allDrivers) setAllDrivers(values.allDrivers.filter(isConductor));
    if (values.shifts) setShifts(values.shifts.data || values.shifts || []);
    setLastUpdate(new Date());
  }, [applyStatsPayload, canManageDisconnects]);

  const loadDynamicData = useCallback(async (isInitial = false) => {
    const loadId = ++latestLoadIdRef.current;
    if (isInitial) setStatsLoading(true);
    const { values, failures } = await loadDashboardResults(user);
    if (loadId !== latestLoadIdRef.current) return;

    applyLoadedValues(values);
    failures.forEach((failure) => showLoadError(failure.error, `No se pudieron cargar ${failure.label}.`));
    if (isInitial) setStatsLoading(false);
  }, [user, applyLoadedValues, showLoadError]);

  useEffect(() => {
    loadDynamicData(true);
  }, [loadDynamicData]);

  useEffect(() => {
    fetchDestinations({ only_active: true })
      .then((destinationList) => setDestinations(destinationList || []))
      .catch((error) => {
        console.error("Error al cargar destinos del campus:", error);
        showLoadError(error, "No se pudieron cargar los destinos del campus.");
      });
  }, [showLoadError]);

  const actions = useMemo(() => ({
    applyStatsUpdate: (statsPayload) => {
      if (statsPayload) setStats(statsPayload);
      if (statsPayload?.cancellations) setCancellations(statsPayload.cancellations);
      if (statsPayload?.wait_times) setWaitTimes(statsPayload.wait_times);
      setLastUpdate(new Date());
    },
    applyDriverLocation: (event) =>
      setDrivers((previous) => applyLocationToDrivers(previous, event, event.is_in_event || false)),
    markDriverOffline: (driverId) =>
      setDrivers((previous) =>
        previous.map((driver) => (driver.id === driverId ? { ...driver, is_online: false } : driver)),
      ),
    addDisconnectRequest: (event) =>
      setDisconnectRequests((previous) =>
        mergeDisconnectRequests(previous, [
          { driverId: event.driverId, driverName: event.driverName, reason: event.reason },
        ]),
      ),
    resolveDisconnect: (driverId, status) => {
      setDisconnectRequests((previous) => previous.filter((request) => request.driverId !== driverId));
      if (status === DISCONNECT_STATUS.APPROVED) {
        // Se conserva en la mini tabla como constancia de que quedó desconectado por aprobación administrativa.
        setAllDrivers((previous) =>
          previous.map((driver) => (driver.id === driverId ? { ...driver, is_disconnect_approved: true } : driver)),
        );
        setApprovedDisconnects((previousIds) => new Set([...previousIds, driverId]));
        setDrivers((previous) =>
          previous.map((driver) => (driver.id === driverId ? { ...driver, is_online: false } : driver)),
        );
      } else if (status === DISCONNECT_STATUS.REJECTED) {
        // Una solicitud rechazada ya no debe quedar en el listado de desconexiones resueltas.
        setAllDrivers((previous) => previous.filter((driver) => driver.id !== driverId));
      }
    },
  }), []);

  return {
    data: {
      statsLoading, stats, drivers, allDrivers, destinations, shifts, approvedDisconnects,
      disconnectRequests, cancellations, waitTimes, lastUpdate, canManageDisconnects,
    },
    actions,
  };
}
