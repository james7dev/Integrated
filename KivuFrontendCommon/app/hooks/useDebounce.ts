import { useEffect, useRef, useState } from "react";

/**
 * useDebounce
 * Returns a debounced copy of `value` that only updates after
 * the user has stopped changing it for `delay` milliseconds.
 *
 * Options:
 *   leading: if true, the first update in a burst fires
 *             immediately, then a trailing update fires at
 *             the end of the burst.
 *
 * Guarantees:
 *   - No stale timers across re-renders.
 *   - No memory leaks when the component unmounts
 *   - Leading mode correctly resets between separate bursts.
 *   - Works with any value type (uses Object.is internally).
 */
export function useDebounce<T>(
  value: T,
  delay: number,
  options?: { leading?: boolean }
): T {
  const leading = options?.leading ?? false;

  // The stable copy handed back to the caller.
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  // Internal implementation refs — never need to be reactive.
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leadingFiredRef = useRef(false);

  useEffect(() => {
    // Cancel any timer left over from the previous value change.
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }

    if (leading && !leadingFiredRef.current) {
      // First change in a burst: update immediately and mark
      // the leading edge as fired.
      leadingFiredRef.current = true;
      setDebouncedValue(value);
    }

    // Always schedule a trailing update.
    // For the leading case this ensures the latest value lands
    // even if the user kept typing, and resets the leading flag
    // so the next burst starts fresh.
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setDebouncedValue(value);
      leadingFiredRef.current = false; // ready for the next burst
    }, delay);

    // Cleanup: cancel if the component unmounts or if `value`
    // changes before the timer fires, prevents stale updates
    // from landing on an already-updated or unmounted component.
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [value, leading]);

  return debouncedValue;
}

/*
HOW TO USE:
 *
 * Trailing (default):  update fires after the user stops:
 *
 *   const debouncedSearch = useDebounce(search, 300);
 *
 *   useEffect(() => {
 *     fetchSuppliers(debouncedSearch);
 *   }, [debouncedSearch]);
 *
 *
 * Leading + trailing:  fires immediately on first change,
 * then again after the user stops:
 *
 *   const debouncedSearch = useDebounce(search, 300, { leading: true });
 *
 * Ex. usage in this SupplierTable.tsx in KivuIMSFrontendContainerApp:
 *
 *   const debouncedSearch = useDebounce(search, 300);
 *
 *   const filteredList = useMemo(
 *     () =>
 *       suppliers.filter((s) =>
 *         Object.values(s)
 *           .join(" ")
 *           .toLowerCase()
 *           .includes(debouncedSearch.toLowerCase())
 *       ),
 *     [suppliers, debouncedSearch]
 *   );
 */
