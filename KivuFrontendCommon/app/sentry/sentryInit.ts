import * as Sentry from "@sentry/react";

export const initSentry = () => {
  if (process.env.REACT_APP_SENTRY_ENABLED !== "true") return;

  Sentry.init({
    dsn: process.env.REACT_APP_SENTRY_DSN as string,
    environment: process.env.REACT_APP_ENVIRONMENT as string,
    sendDefaultPii: true,
    attachStacktrace: true,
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
};
