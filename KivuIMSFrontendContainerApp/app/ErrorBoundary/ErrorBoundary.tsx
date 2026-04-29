import React from "react";
import * as Sentry from "@sentry/react";
import GlobalErrorFallback from "./GlobalErrorFallback";

interface Props {
  children: React.ReactNode;
}

const ErrorBoundaryComponent: React.FC<Props> = ({ children }) => {
  return (
    <Sentry.ErrorBoundary
      fallback={({ error, resetError }) => (
        <GlobalErrorFallback error={error} onRetry={resetError} />
      )}
    >
      {children}
    </Sentry.ErrorBoundary>
  );
};

export default ErrorBoundaryComponent;
