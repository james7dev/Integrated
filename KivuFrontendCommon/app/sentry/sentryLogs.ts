import * as Sentry from "@sentry/react";
import { SENTRY_LOG_LEVEL } from "./sentryEnums";
import { getLocalStorageElement } from "../utils/localStorageUtils";
import { LOCAL_STORAGE_KEYS } from "../enums/localStorage";

/**
 * Capture an exception to Sentry with additional context.
 *
 * @param exceptionName - Name/description of the exception
 * @param error - The error object or exception
 * @param userId - Optional user ID for context
 * @param companyId - Optional company ID for context
 * @param storeId - Optional store ID for context
 * @param options - Additional custom options to include
 */
export const captureSentryException = (
  exceptionName: string,
  error: unknown,
  userId?: string,
  companyId?: string,
  storeId?: string,
  options?: { [key: string]: string }
) => {
  Sentry.withScope((scope: Sentry.Scope) => {
    scope.setExtra("additionalInfo", {
      companyId,
      userId,
      storeId,
      ...(options ? options : {}),
      userAgent: navigator.userAgent,
      language: getLocalStorageElement(LOCAL_STORAGE_KEYS.LANG),
      screen: {
        width: window.screen.width,
        height: window.screen.height,
        pixelRatio: window.devicePixelRatio
      },
      pathName: window.location.pathname,
      origin: window.location.origin,
      href: window.location.href
    });

    const exception = new Error(exceptionName);
    if (error) {
      Object.assign(exception, { cause: error });
    }
    Sentry.captureException(exception);
  });
};

/**
 * Send a structured log message to Sentry.
 *
 * @param logLevel - The severity level of the log
 * @param logMessage - The message to log
 * @param userId - Optional user ID for context
 * @param companyId - Optional company ID for context
 * @param storeId - Optional store ID for context
 * @param options - Additional custom options to include
 */
export const sendSentryLog = (
  logLevel: SENTRY_LOG_LEVEL,
  logMessage: string,
  userId?: string,
  companyId?: string,
  storeId?: string,
  options?: { [key: string | number]: string | number }
) => {
  const finalOptions = {
    companyId,
    userId,
    storeId,
    ...(options ? options : {}),
    userAgent: navigator.userAgent,
    language: getLocalStorageElement(LOCAL_STORAGE_KEYS.LANG),
    screen: {
      width: window.screen.width,
      height: window.screen.height,
      pixelRatio: window.devicePixelRatio
    },
    pathName: window.location.pathname,
    origin: window.location.origin,
    href: window.location.href
  };

  Sentry.withScope((scope: Sentry.Scope) => {
    scope.setExtra("additionalInfo", finalOptions);
    const level: Sentry.SeverityLevel =
      logLevel === SENTRY_LOG_LEVEL.FATAL
        ? "fatal"
        : logLevel === SENTRY_LOG_LEVEL.ERROR
          ? "error"
          : logLevel === SENTRY_LOG_LEVEL.WARNING
            ? "warning"
            : logLevel === SENTRY_LOG_LEVEL.TRACE
              ? "debug"
              : "info";
    scope.setLevel(level);

    Sentry.captureMessage(logMessage, level);
  });
};
