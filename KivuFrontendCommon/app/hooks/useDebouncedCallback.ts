import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

// useLayoutEffect warns during SSR. Guard so this file is safe
// in Jest / jsdom test environments that skip layout effects.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * useDebouncedCallback
 * Returns a stable debounced version of `callback` that only
 * executes after `delay` milliseconds of inactivity.
 *
 * Guarantees:
 *   - The returned function reference never changes, so it is
 *     safe to pass as an event handler prop without causing
 *     child re-renders.
 *   - Always calls the *latest* version of `callback` and no
 *     stale closures even when the callback captures fresh
 *     component state or props.
 *   - Pending timers are cancelled on unmount, preventing
 *     "can't perform state update on unmounted component"
 *     warnings, especially important in MFE shells where
 *     components can unmount between route changes.
 */
export function useDebouncedCallback<
  T extends (...args: Parameters<T>) => void
>(callback: T, delay: number): (...args: Parameters<T>) => void {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Always points to the latest callback — updated synchronously
  // before every paint so the debounced wrapper never holds a
  // stale closure over component state or props.
  const callbackRef = useRef<T>(callback);
  useIsomorphicLayoutEffect(() => {
    callbackRef.current = callback;
  });

  // Cancel any pending timer when the component unmounts.
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Empty dep array → stable function reference for the
  // entire lifetime of the component.
  return useCallback((...args: Parameters<T>) => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      callbackRef.current(...args);
    }, delay);

    // `delay` is intentionally excluded from deps.
    // Changing it mid-use is not a supported pattern.
  }, []);
}

/*
 *HOW TO USE:
 *
 * Basic: 
 *  debounce an API call triggered by user input:
 *
 *   const handleSearch = useDebouncedCallback((text: string) => {
 *     api.getSuppliers(text);
 *   }, 300);
 *
 *   <TextField onChange={(e) => handleSearch(e.target.value)} />
 
 *
 * Ex. usage in this ProductsAndCategoryMFE in AddProductModal.tsx:
 * Avoid firing the supplier-list fetch on every store-selector
 * change when the user is switching quickly between stores.
 *
 *   const debouncedFetchSuppliers = useDebouncedCallback(
 *     (storeId: string) => {
 *       fetchSupplierList({ storeId }).catch(() => {});
 *     },
 *     400
 *   );
 *
 *   useEffect(() => {
 *     if (supplierScopeStoreId) {
 *       debouncedFetchSuppliers(supplierScopeStoreId);
 *     }
 *   }, [supplierScopeStoreId, debouncedFetchSuppliers]);
 */
