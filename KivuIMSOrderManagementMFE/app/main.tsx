/**
 * OrderManagementMFE Main Entry Point
 *
 * This file is for standalone development/testing of the MFE.
 * In production, the MFE is loaded via Module Federation from the Container.
 *
 * To run standalone: npm run dev
 * To run via Container: Start Container and it will load this MFE remotely
 */
import React from "react";
import ReactDOM from "react-dom/client";
import { Routes, Route } from "react-router-dom";
import {
  initSentry,
  PAGE_PORTAL_ORDERS,
  PORTAL_PREFIX
} from "@kivunova/kivufrontendcommon";
import AppProviders from "./AppProviders";
import LocalizedNavigateToOrders from "./components/common/LocalizedNavigate";
import RemoteEntry from "./remoteEntry";
import "./i18n/i18n";
import "./app.css";
import ErrorBoundary from "./ErrorBoundary/ErrorBoundary";

// initialize sentry
initSentry();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <AppProviders wrapWithRouter={true} withAlertBanner={true}>
      <Routes>
        {/* Wrap MFE routes with portal prefix for standalone development */}
        <Route
          path={`${PORTAL_PREFIX}/${PAGE_PORTAL_ORDERS}/*`}
          element={<RemoteEntry />}
        />
        <Route path={`${PORTAL_PREFIX}/finance/*`} element={<RemoteEntry />} />
        {/* Default redirect to portal/orders/purchase (localized path) */}
        <Route path="/" element={<LocalizedNavigateToOrders />} />
      </Routes>
    </AppProviders>
  </ErrorBoundary>
);
