import * as Sentry from "@sentry/react";

/**
 * Initialize Sentry for error tracking and performance monitoring.
 *
 * This should be called early in the application lifecycle, typically in main.tsx.
 * Sentry will only initialize if REACT_APP_SENTRY_ENABLED is set to true.
 */
export const initSentry = () => {
  const sentryEnabled = process.env.REACT_APP_SENTRY_ENABLED;

  if (sentryEnabled === "true") {
    Sentry.init({
      dsn: process.env.REACT_APP_SENTRY_DSN as string,
      environment: process.env.REACT_APP_ENVIRONMENT as string,
      sendDefaultPii: true,
      integrations: [
        Sentry.browserTracingIntegration(),
        Sentry.replayIntegration(),
        Sentry.consoleLoggingIntegration({ levels: ["warn", "error"] })
      ],
      replaysSessionSampleRate: 0.1,
      replaysOnErrorSampleRate: 1.0,
      tracesSampleRate: 1.0,
      enableLogs: true
    });
  }
};
