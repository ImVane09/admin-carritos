import { useState, useEffect, useRef, useCallback } from "react";
import { fetchTrips } from "../../../../services/adminService";
import { useDebounce } from "../../../../hooks/useDebounce";
import {
  TRIP_PAGINATION_CONFIG,
  DEFAULT_TRIP_STATS,
} from "../constants/tripConstants";

const SEARCH_DEBOUNCE_DELAY_MS = 500;

/**
 * Hook personalizado para gestionar el ciclo de vida, filtros, paginación y métricas
 * del historial de viajes en el panel de administración.
 */
export function useTripsHistory(externalToastReference = null) {
  const internalToastReference = useRef(null);
  const toastReference = externalToastReference || internalToastReference;

  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(TRIP_PAGINATION_CONFIG.DEFAULT_PAGE);
  const [totalRecords, setTotalRecords] = useState(0);
  const [globalStats, setGlobalStats] = useState(DEFAULT_TRIP_STATS);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [dateRangeFilter, setDateRangeFilter] = useState(null);

  const debouncedQuery = useDebounce(searchQuery, SEARCH_DEBOUNCE_DELAY_MS);
  const isFirstRenderReference = useRef(true);

  // Reinicia a la primera página cuando el usuario modifica la búsqueda
  useEffect(() => {
    if (isFirstRenderReference.current) {
      isFirstRenderReference.current = false;
      return;
    }
    setPage(TRIP_PAGINATION_CONFIG.DEFAULT_PAGE);
  }, [debouncedQuery]);

  const handleStatusFilterChange = useCallback((newStatusValue) => {
    setStatusFilter(newStatusValue);
    setPage(TRIP_PAGINATION_CONFIG.DEFAULT_PAGE);
  }, []);

  const loadTrips = useCallback(async () => {
    setLoading(true);
    try {
      const requestParameters = {
        per_page: TRIP_PAGINATION_CONFIG.DEFAULT_PAGE_SIZE,
        page,
        search: debouncedQuery,
      };

      if (statusFilter && statusFilter !== "all") {
        requestParameters.state_name = statusFilter;
      }

      if (dateRangeFilter && Array.isArray(dateRangeFilter)) {
        const [startDateValue, endDateValue] = dateRangeFilter;
        if (startDateValue) {
          requestParameters.start_date = startDateValue.toISOString();
        }
        if (endDateValue) {
          requestParameters.end_date = endDateValue.toISOString();
        }
      }

      const apiResponse = await fetchTrips(requestParameters);

      setTrips(apiResponse?.data || []);
      setTotalRecords(apiResponse?.total || 0);

      if (apiResponse?.total_terminados !== undefined) {
        setGlobalStats({
          terminados: apiResponse.total_terminados || 0,
          cancelados: apiResponse.total_cancelados || 0,
          total: apiResponse.total_registrados || 0,
        });
      }
    } catch (errorObject) {
      console.error("Error al cargar historial de viajes:", errorObject);
      toastReference.current?.show({
        severity: "error",
        summary: "Error",
        detail: "No se pudo cargar el historial de viajes de la API.",
      });
      setTrips([]);
      setTotalRecords(0);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedQuery, statusFilter, dateRangeFilter, toastReference]);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  return {
    trips,
    loading,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter: handleStatusFilterChange,
    page,
    setPage,
    totalRecords,
    globalStats,
    selectedTrip,
    setSelectedTrip,
    reloadTrips: loadTrips,
    toastReference,
    dateRangeFilter,
    setDateRangeFilter,
  };
}

export default useTripsHistory;
