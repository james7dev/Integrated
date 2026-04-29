import React, { type FC, type ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  AlertBannerProvider,
  KivunovaI18nProvider
} from "@kivunova/kivufrontendcommon";
import { Provider } from "react-redux";
import { store } from "./store/store";
import AlertBannerText from "./components/common/AlertBanner/AlertBanner";

/**
 * AppProviders for OrderManagementMFE
 *
 * Note: AuthProviders is not needed here - authentication is handled by the Container.
 *
 * @param wrapWithRouter - If true, wraps children with BrowserRouter (for standalone development).
 *                         If false or undefined, no Router wrapper (for Module Federation remote loading).
 * @param withAlertBanner - When true, wraps with AlertBannerProvider + banner UI (standalone dev/tests).
 *                          Must be false when loaded in the UI shell so alerts use the host context
 *                          and appear in the shell Topbar.
 */

interface AppProvidersProps {
  children: ReactNode;
  wrapWithRouter?: boolean;
  withAlertBanner?: boolean;
}

// Create QueryClient once outside component to preserve cache across re-renders
const queryClient = new QueryClient();

const AppProviders: FC<AppProvidersProps> = ({
  children,
  wrapWithRouter = false,
  withAlertBanner = false
}) => {
  const inner = withAlertBanner ? (
    <AlertBannerProvider>
      <AlertBannerText />
      {children}
    </AlertBannerProvider>
  ) : (
    children
  );

  const content = (
    <QueryClientProvider client={queryClient}>
      <KivunovaI18nProvider>{inner}</KivunovaI18nProvider>
    </QueryClientProvider>
  );

  return (
    <React.StrictMode>
      <Provider store={store}>
        {wrapWithRouter ? <BrowserRouter>{content}</BrowserRouter> : content}
      </Provider>
    </React.StrictMode>
  );
};

export default AppProviders;
