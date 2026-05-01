import { useEffect, useLayoutEffect, useRef, useState } from "react";

// useLayoutEffect warns during SSR. Guard so this file is safe
// in Jest / jsdom test environments that skip layout effects.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * useStableValue
 * Returns a stable reference for `value` that only updates
 * when the value actually changes (deep equality comparison).
 *
 * We can use this when a parent component passes a prop that changes
 * identity on every render — e.g. an inline object or array
 * literal, but whose contents stay the same, and we want to
 * prevent unnecessary child re-renders or effect re-runs.
 *
 * Guarantees:
 *   - The stable value is initialised synchronously from the
 *     very first render (via useRef initialisation), so there
 *     is no one-render flicker of the unstable prop.
 *   - Subsequent updates are applied before paint via
 *     useIsomorphicLayoutEffect, also preventing flicker.
 *   - No infinite update loops.
 */
export function useStableValue<T>(value: T): T {
  // Initialise ref synchronously with the first value so the
  // stable copy is correct on the very first render — no flicker.
  const ref = useRef<T>(value);

  // A counter used only to trigger a re-render when the ref's
  // value changes.  The caller always reads from ref.current.
  const [, forceUpdate] = useState(0);

  // Synchronous before paint: keeps ref.current current and
  // triggers a re-render only when the underlying value changes.
  useIsomorphicLayoutEffect(() => {
    const hasChanged =
      typeof value === "object" && value !== null
        ? JSON.stringify(ref.current) !== JSON.stringify(value)
        : !Object.is(ref.current, value);

    if (hasChanged) {
      ref.current = value;
      forceUpdate((n) => n + 1);
    }
  });

  return ref.current;
}

/*
 HOW TO USE:
 *
 * Basic:
 * stabilise a prop that is re-created on every render:
 *
 *   const stableInvoice = useStableValue(invoice);
 *
 *   // This effect only re-runs when the invoice data genuinely
 *   // changes, not on every unrelated parent re-render.
 *   useEffect(() => {
 *     reset({ amount: stableInvoice.remainingAmount });
 *   }, [stableInvoice, reset]);
 *
 * Ex. usage in this OrdersManagementMFE in CreatePaymentModal.tsx:
 * The `invoice` prop can be re-created on every parent render
 * (e.g. when the order-detail component re-renders after a
 * status poll).  Stabilise it so the form-reset useEffect only
 * fires when the invoice data genuinely changes.
 *
 *   const stableInvoice = useStableValue(invoice);
 *
 *   useEffect(() => {
 *     if (open) {
 *       reset({
 *         invoiceId:     stableInvoice.invoiceId,
 *         amount:        stableInvoice.remainingAmount,
 *         paymentMethod: PaymentMethod.CASH,
 *         paymentDate:   new Date().toISOString().split("T")[0],
 *         transactionReference: undefined,
 *         notes: "",
 *       });
 *     }
 *   }, [open, stableInvoice, reset]);
 */
