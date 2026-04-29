import React, { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import {
  isProd,
  PAGE_PORTAL_COMPANY,
  PAGE_PORTAL_PEOPLE_EMPLOYEES,
  PAGE_PORTAL_PROFILE,
  PAGE_PORTAL_STORE,
  PAGE_PORTAL_STORE_DETAILS,
  PAGE_PORTAL_STORES,
  PAGE_ROUTE_FORGOT_PASSWORD,
  PAGE_ROUTE_LOGIN,
  PAGE_ROUTE_REGISTRATION,
  RemoteTenantConfig,
  TenantId
} from "@kivunova/kivufrontendcommon";
import PortalHomePage from "./components/Portal/PortalHomePage";
import Welcome from "./components/Welcome";
import Login from "./components/Login/Login";
import Registration from "./components/Registration/Registration";
import ForgotPasswordWrapper from "./components/ForgotPassword/ForgotPasswordWrapper";
import UserProfile from "./components/Profile/UserProfile";
import RemoteComponent from "./components/RemoteComponent/RemoteComponent";
import RemoteMembership from "./components/RemoteComponent/RemoteMembership";
import LanguageLayout from "./components/LanguageLayout";
import AppShell from "./components/AppShell/AppShell";
import EmployeeList from "./components/Employees/EmployeeList";
import EmployeeDetailPage from "./components/Employees/EmployeeDetailPage";
import CompanyProfile from "./components/Company/CompanyProfile";
import StoreDetailPage from "./components/Store/StoreDetailPage";
import StoreList from "./components/Store/StoreList";
import StoreView from "./components/Store/StoreView";
import { preloadRemoteEntries } from "./Utils/preloadRemotes";
import { PAGE_ROUTE_DOWNLOAD_APPS } from "./constants/publicRoutes";
import DownloadAppsPage from "./components/DownloadApps/DownloadAppsPage";

const Routers = () => {
  useEffect(() => {
    // Preload remote entries immediately (lightweight approach)
    preloadRemoteEntries();
  }, []);

  return (
    <Routes>
      {/* Wrap language-specific routing */}
      <Route path="/:lang?" element={<LanguageLayout />}>
        {/* Public routes */}
        <Route index element={<Welcome />} />
        <Route path={PAGE_ROUTE_LOGIN} element={<Login />} />
        <Route path={PAGE_ROUTE_REGISTRATION} element={<Registration />} />
        <Route path={PAGE_ROUTE_DOWNLOAD_APPS} element={<DownloadAppsPage />} />
        <Route
          path={PAGE_ROUTE_FORGOT_PASSWORD}
          element={<ForgotPasswordWrapper />}
        />

        <Route
          path={PAGE_ROUTE_FORGOT_PASSWORD}
          element={<ForgotPasswordWrapper />}
        />

        {/* Standalone Membership MFE - outside AppShell */}
        <Route path="membership/*" element={<RemoteMembership />} />

        {/* Authenticated / portal routes */}
        <Route path="portal" element={<AppShell />}>
          <Route index element={<PortalHomePage />} />
          {/* ✅ Nested inside AppShell via <Outlet> */}
          <Route path={PAGE_PORTAL_PROFILE} element={<UserProfile />} />
          <Route path={PAGE_PORTAL_COMPANY} element={<CompanyProfile />} />
          <Route path={PAGE_PORTAL_STORE} element={<StoreView />} />
          {/* Product/Category routes now handled by ProductAndCategoryMFE via RemoteComponent */}
          <Route
            path={PAGE_PORTAL_PEOPLE_EMPLOYEES}
            element={<EmployeeList />}
          />
          <Route
            path={`${PAGE_PORTAL_PEOPLE_EMPLOYEES}/:employeeId`}
            element={<EmployeeDetailPage />}
          />
          <Route path={PAGE_PORTAL_STORES} element={<StoreList />} />
          <Route
            path={PAGE_PORTAL_STORE_DETAILS}
            element={<StoreDetailPage />}
          />

          {/* Order/Invoice/Payment/Receipt routes now handled by OrdersMFE via RemoteComponent */}

          {/* Dynamic remote routes - pass url/scope/module to RemoteComponent */}
          {/* Show all routes in dev/staging (isProd = false), only non-dev-only routes in prod */}
          {RemoteTenantConfig.filter((t) => !isProd() || !t.isDevOnly)
            .filter((t) => t.appName !== TenantId.MEMBERSHIP_MFE)
            .flatMap((tenant) =>
              tenant.routes.map((r) => (
                <Route
                  key={`${tenant.appName}-${r.path}`}
                  path={r.path}
                  element={
                    <RemoteComponent
                      key={`${tenant.appName}-${r.scope}-${r.module}`}
                      url={tenant.remoteUrl}
                      scope={r.scope}
                      module={r.module}
                    />
                  }
                />
              ))
            )}
        </Route>
      </Route>

      {/* Fallback route */}
      <Route path="*" element={<div>Page not found!</div>} />
    </Routes>
  );
};

export default Routers;
