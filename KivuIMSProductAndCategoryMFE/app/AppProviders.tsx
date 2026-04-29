import React, { type FC, type ReactNode, useMemo } from "react";
import MfeUserProfileSync from "./MfeUserProfileSync";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  AlertBannerProvider,
  KivunovaI18nProvider
} from "@kivunova/kivufrontendcommon";
import { Provider } from "react-redux";
import { store } from "./store/store";

/**
 * AppProviders for ProductAndCategoryMFE
 *
 * Note: AuthProviders is not needed here - authentication is handled by the Container.
 * `MfeUserProfileSync` loads `getProfile` into this bundle's Redux so nested routes
 * see `userDetails` (same pattern as other MFEs; no React context bridge from the host).
 *
 * @param wrapWithRouter - If true, wraps children with BrowserRouter (for standalone development).
 *                         If false or undefined, no Router wrapper (for Module Federation remote loading).
 * @param wrapWithAlertBanner - If true, wraps children with AlertBannerProvider (for standalone).
 *                              If false, no AlertBanner wrapper so the host's banner context is used (for remote).
 */

interface AppProvidersProps {
  children: ReactNode;
  wrapWithRouter?: boolean;
  wrapWithAlertBanner?: boolean;
}

const AppProviders: FC<AppProvidersProps> = ({
  children,
  wrapWithRouter = false,
  wrapWithAlertBanner = true
}) => {
  const queryClient = useMemo(() => new QueryClient(), []);

  const content = (
    <QueryClientProvider client={queryClient}>
      <KivunovaI18nProvider>
        {wrapWithAlertBanner ? (
          <AlertBannerProvider>{children}</AlertBannerProvider>
        ) : (
          children
        )}
      </KivunovaI18nProvider>
    </QueryClientProvider>
  );

  return (
    <React.StrictMode>
      <Provider store={store}>
        <MfeUserProfileSync />
        {wrapWithRouter ? <BrowserRouter>{content}</BrowserRouter> : content}
      </Provider>
    </React.StrictMode>
  );
};

export default AppProviders;
