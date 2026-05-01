/**
 * Set on Errors thrown by {@link fetchGraphQL} / {@link uploadFileGraphQL} after `setAlert`
 * so callers can avoid showing a second generic error.
 * Keep in sync with consumers that check this key (container / MFE supplier & customer create hooks, common useSupplier onError).
 */
export const KIVU_GRAPHQL_ALERT_SHOWN = "__KIVU_GRAPHQL_ALERT_SHOWN__";

export function markGraphQLAlertShown(error: Error): Error {
  (error as unknown as Record<string, unknown>)[KIVU_GRAPHQL_ALERT_SHOWN] =
    true;
  return error;
}

export function isGraphQLHandledAlertError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error as unknown as Record<string, unknown>)[KIVU_GRAPHQL_ALERT_SHOWN] ===
      true
  );
}
