import { useCallback, useState } from "react";
import { getApiErrorMessage } from "../../../../utils/apiError";

const DROPDOWN_PAGE_SIZE = 10;
const FIRST_PAGE = 1;
const LOADER_OPTION = Object.freeze({ id: "loader", isLoader: true });

/**
 * Loads a dropdown's options page by page (infinite scroll) so large catalogs are not fetched at once.
 */
export function useInfiniteDropdown({ fetchItems, requestParams = {}, errorMessage, toastRef }) {
  const [dropdownState, setDropdownState] = useState({ items: [], total: 0, loading: false, page: FIRST_PAGE });

  const loadPage = useCallback(async (pageToLoad = FIRST_PAGE) => {
    if (dropdownState.loading) return;
    setDropdownState((previousState) => ({ ...previousState, loading: true }));
    try {
      const response = await fetchItems({
        ...requestParams,
        page: pageToLoad,
        per_page: DROPDOWN_PAGE_SIZE,
        status: "active",
      });
      const newItems = response.data || [];
      setDropdownState((previousState) => ({
        items: pageToLoad === FIRST_PAGE ? newItems : [...previousState.items, ...newItems],
        total: response.total || newItems.length,
        page: pageToLoad,
        loading: false,
      }));
    } catch (error) {
      console.error(errorMessage, error);
      toastRef.current?.show({ severity: "error", summary: "Error", detail: getApiErrorMessage(error, errorMessage) });
      setDropdownState((previousState) => ({ ...previousState, loading: false }));
    }
  }, [dropdownState.loading, fetchItems, requestParams, errorMessage, toastRef]);

  const hasMoreItems = dropdownState.items.length < dropdownState.total;
  const options = hasMoreItems ? [...dropdownState.items, LOADER_OPTION] : dropdownState.items;

  const loadNextPage = () => loadPage(dropdownState.page + 1);
  const loadFirstPageOnce = () => {
    if (dropdownState.items.length === 0) loadPage(FIRST_PAGE);
  };

  return { options, loadNextPage, loadFirstPageOnce };
}
