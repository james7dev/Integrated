import { useCallback, useContext } from "react";
import { ReactReduxContext } from "react-redux";
import { captureSentryError } from "../sentry/sentryLogs";

/**
 * Log to the console and send the same error to Sentry with Redux user context.
 * Uses {@link ReactReduxContext} so it works without a Provider (tests) and reads
 * from the correct store instance when wrapped in {@link Provider}.
 */
export function useReportErrorToSentry() {
  const reduxContext = useContext(ReactReduxContext);
  const store = reduxContext?.store;

  return useCallback(
    (message: string, error: unknown, extras?: Record<string, string>) => {
      const userDetails = store?.getState().user?.userDetails;
      console.error(message, error);
      captureSentryError(
        message,
        error,
        userDetails?.id,
        userDetails?.companyId,
        userDetails?.storeId as string | undefined,
        extras
      );
    },
    [store]
  );
}
