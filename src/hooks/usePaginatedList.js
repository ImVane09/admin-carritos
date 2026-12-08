import { useCallback, useEffect, useRef, useState } from "react";
import { useDebounce } from "./useDebounce";
import { getApiErrorMessage } from "../utils/apiError";

const DEFAULT_PAGE_SIZE = 10;
const FIRST_PAGE = 1;
const SEARCH_DEBOUNCE_DELAY_MS = 500;
const TOAST_SEVERITY_ERROR = "error";

const DEFAULT_STATS = Object.freeze({ inactive: 0, deleted: 0 });

function parseDefaultStats(responsePayload) {
  if (responsePayload?.total_inactivos === undefined) return null;
  return {
    inactive: responsePayload.total_inactivos || 0,
    deleted: responsePayload.total_eliminados || 0,
    total: responsePayload.total_registrados || 0,
  };
}

/**
 * Shared server-side pagination + debounced search for the management tables.
 * `filters`, `mapItems` and `parseStats` must be plain objects/stable functions: only the serialized
 * filters re-trigger a fetch.
 */
export function usePaginatedList({
  fetchPage,
  filters = {},
  toastRef,
  loadErrorMessage,
  pageSize = DEFAULT_PAGE_SIZE,
  mapItems,
  parseStats = parseDefaultStats,
  initialStats = DEFAULT_STATS,
}) {
  const [items, setItems] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [loading, setLoading] = useState(true);
  const [globalStats, setGlobalStats] = useState(initialStats);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebounce(searchQuery, SEARCH_DEBOUNCE_DELAY_MS);
  const filterKey = JSON.stringify(filters);
  const [pageState, setPageState] = useState({ page: FIRST_PAGE, scope: "" });
  const latestRequestIdRef = useRef(0);

  // The page is tied to the search/filter scope it was chosen in, so a new search or filter
  // falls back to page 1 without firing an extra request for the stale page.
  const currentScope = `${debouncedQuery}|${filterKey}`;
  const page = pageState.scope === currentScope ? pageState.page : FIRST_PAGE;
  const setPage = useCallback(
    (pageNumber) => setPageState({ page: pageNumber, scope: currentScope }),
    [currentScope],
  );

  const reload = useCallback(async () => {
    const requestId = ++latestRequestIdRef.current;
    const isLatestRequest = () => requestId === latestRequestIdRef.current;
    setLoading(true);
    try {
      const responsePayload = await fetchPage({
        per_page: pageSize,
        page,
        search: debouncedQuery,
        ...JSON.parse(filterKey),
      });
      if (!isLatestRequest()) return;

      const rows = responsePayload?.data || [];
      setItems(mapItems ? mapItems(rows) : rows);
      setTotalRecords(responsePayload?.total || 0);
      const parsedStats = parseStats(responsePayload);
      if (parsedStats) setGlobalStats(parsedStats);
    } catch (error) {
      console.error(loadErrorMessage, error);
      if (!isLatestRequest()) return;
      toastRef?.current?.show({
        severity: TOAST_SEVERITY_ERROR,
        summary: "Error",
        detail: getApiErrorMessage(error, loadErrorMessage),
      });
      setItems([]);
      setTotalRecords(0);
    } finally {
      if (isLatestRequest()) setLoading(false);
    }
  }, [fetchPage, page, debouncedQuery, filterKey, pageSize, mapItems, parseStats, loadErrorMessage, toastRef]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { items, totalRecords, loading, globalStats, page, setPage, searchQuery, setSearchQuery, reload };
}
