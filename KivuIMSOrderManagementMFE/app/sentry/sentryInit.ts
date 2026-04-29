import * as Sentry from "@sentry/react";

// Webpack uses process.env with REACT_APP_ prefix
const sentryEnabled = process.env.REACT_APP_SENTRY_ENABLED;

if (sentryEnabled === "true" || sentryEnabled === true) {
  Sentry.init({
    dsn: process.env.REACT_APP_SENTRY_DSN as string,
    environment: process.env.REACT_APP_ENVIRONMENT as string,
    sendDefaultPii: true,
    integrations: [
      Sentry.browserTracingIntegration(), // ⭐ required for tracing
      Sentry.replayIntegration()
    ],
    enableLogs: true
  });
}
