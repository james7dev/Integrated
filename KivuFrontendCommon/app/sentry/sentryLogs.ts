import * as Sentry from "@sentry/react";
import { SENTRY_LOG_LEVEL } from "./sentryEnums";
import { getLocalStorageElement } from "../utils/localStorageUtils";
import { LOCAL_STORAGE_KEYS } from "../enums/localStorage";

type SentryAttributes = Record<string, string | number | boolean>;

const getBrowserContext = (): SentryAttributes => ({
  user_agent:
    typeof navigator !== "undefined" ? navigator.userAgent : "unknown",
  language: getLocalStorageElement(LOCAL_STORAGE_KEYS.LANG) ?? "",
  screen_width: typeof window !== "undefined" ? window.screen.width : 0,
  screen_height: typeof window !== "undefined" ? window.screen.height : 0,
  pixel_ratio: typeof window !== "undefined" ? window.devicePixelRatio : 1,
  path_name:
    typeof window !== "undefined" ? window.location.pathname : "unknown",
  origin: typeof window !== "undefined" ? window.location.origin : "unknown",
  href: typeof window !== "undefined" ? window.location.href : "unknown"
});

const buildAttributes = (options?: SentryAttributes): SentryAttributes => ({
  ...getBrowserContext(),
  ...(options ?? {})
});

export const sendSentryLog = (
  logLevel: SENTRY_LOG_LEVEL,
  logMessage: string,
  context?: SentryAttributes
): void => {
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

  Sentry.withScope((scope) => {
    scope.setExtras(buildAttributes(context));
    Sentry.captureMessage(logMessage, level);
  });
};

interface ErrorWithOriginalValue extends Error {
  originalValue?: unknown;
}

export const captureSentryException = (
  exceptionName: string,
  error: unknown,
  context?: SentryAttributes
): void => {
  Sentry.withScope((scope: Sentry.Scope) => {
    scope.setTag("exception_name", exceptionName);
    scope.setExtras(buildAttributes(context));

    if (error instanceof Error) {
      Sentry.captureException(error);
    } else {
      const wrapped: ErrorWithOriginalValue = new Error(exceptionName);
      if (error !== undefined && error !== null) {
        wrapped.originalValue = error;
      }
      Sentry.captureException(wrapped);
    }
  });
};
