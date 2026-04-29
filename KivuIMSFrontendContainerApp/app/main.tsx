import React from "react";
import ReactDOM from "react-dom/client";
import { initSentry } from "@kivunova/kivufrontendcommon";
import Routers from "./Routers";
import AppProviders from "./AppProviders";
import { registerServiceWorker } from "./registerServiceWorker";
import "./i18n/i18n";
import "./app.css";
import ErrorBoundary from "./ErrorBoundary/ErrorBoundary";
// initialize sentry logs
initSentry();
registerServiceWorker();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <AppProviders>
      <Routers />
    </AppProviders>
  </ErrorBoundary>
);
