import { useEffect, useRef, useState } from "react";

/**
 * useThrottle
 * Returns a throttled copy of `value` that updates at most
 * once per `delay` milliseconds.
 *
 * Behaviour:
 *   - Leading edge: the value commits immediately on the first
 *     change after a cooldown period has elapsed.
 *   - Trailing edge: if the value changes during the cooldown,
 *     one final update fires at the end so the latest value
 *     is never silently dropped.
 *
 * Guarantees:
 *   - No runaway re-renders on high-frequency inputs such as
 *     scroll, resize, or chart-data polling.
 *   - The most recent value is always eventually committed
 *     (trailing update).
 *   - No memory leaks on unmount.
 */
export function useThrottle<T>(value: T, delay: number): T {
  const [throttled, setThrottled] = useState<T>(value);

  // Timestamp of the last time we committed a value to state.
  const lastCommitRef = useRef<number>(0);

  // A pending trailing timer — cancelled on each new value so
  // only one trailing update can be in flight at a time.
  const trailingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const now = Date.now();
    const elapsed = now - lastCommitRef.current;
    const remaining = delay - elapsed;

    if (remaining <= 0) {
      // ── Leading edge ────────────────────────────────────────
      // Enough time has passed since the last commit: update
      // immediately and cancel any stale trailing timer.
      if (trailingTimerRef.current !== null) {
        clearTimeout(trailingTimerRef.current);
        trailingTimerRef.current = null;
      }
      lastCommitRef.current = now;
      setThrottled(value);
    } else {
      // ── Trailing edge ───────────────────────────────────────
      // We are inside the cooldown window.  Replace any existing
      // trailing timer so only the latest value is scheduled.
      if (trailingTimerRef.current !== null) {
        clearTimeout(trailingTimerRef.current);
      }
      trailingTimerRef.current = setTimeout(() => {
        trailingTimerRef.current = null;
        lastCommitRef.current = Date.now();
        setThrottled(value);
      }, remaining);
    }

    // Cleanup: cancel the trailing timer if the component
    // unmounts or if a new value arrives before it fires.
    return () => {
      if (trailingTimerRef.current !== null) {
        clearTimeout(trailingTimerRef.current);
        trailingTimerRef.current = null;
      }
    };
  }, [value, delay]);

  return throttled;
}

/*
 HOW TO USE:
 *
 * Basic:
 * throttle a scroll position to at most one update
 * per 200 ms:
 *
 *   const throttledScrollY = useThrottle(scrollY, 200);
 *
 *   useEffect(() => {
 *     updateStickyHeader(throttledScrollY);
 *   }, [throttledScrollY]);
 *
 * ─────────────────────────────────────────────────────────────
 *
 * Ex. usage in our IMS, any MFE that renders a live
 * order-progress indicator from a polling endpoint:
 *
 *   // Polling fires every 500 ms but we only want to re-render
 *   // the progress bar at most once per second.
 *   const throttledProgress = useThrottle(orderProgress, 1000);
 *
 *   return <LinearProgress value={throttledProgress} />;
 */
