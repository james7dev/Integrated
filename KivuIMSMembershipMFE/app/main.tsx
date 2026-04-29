/**
 * MembershipManagementMFE Main Entry Point
 *
 * This file is for standalone development/testing of the MFE.
 * In production, the MFE is loaded via Module Federation from the Container.
 *
 * To run standalone: npm run dev
 * To run via Container: Start Container and it will load this MFE remotely
 */
import React from "react";
import ReactDOM from "react-dom/client";
import { Routes, Route, Navigate } from "react-router-dom";
import {
  PAGE_ROUTE_MEMBERSHIP,
  initSentry,
} from "@kivunova/kivufrontendcommon";
import { MEMBERSHIP_BASE } from "./constants/routes";
import AppProviders from "./AppProviders";
import RemoteEntry from "./RemoteEntry";
import "./i18n/i18n";
import "./app.css";
import ErrorBoundary from "./ErrorBoundary/ErrorBoundary";

initSentry();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <AppProviders wrapWithRouter={true}>
      <Routes>
        {/* Standalone membership route */}
        <Route path={`${PAGE_ROUTE_MEMBERSHIP}/*`} element={<RemoteEntry />} />
        {/* Default redirect to /membership */}
        <Route path="/" element={<Navigate to={MEMBERSHIP_BASE} replace />} />
      </Routes>
    </AppProviders>
  </ErrorBoundary>,
);
