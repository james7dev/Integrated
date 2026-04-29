import React, { type FC, type ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  AlertBannerProvider,
  KivunovaI18nProvider,
} from "@kivunova/kivufrontendcommon";
import { Provider } from "react-redux";
import { store } from "./store/store";

/**
 * AppProviders for OrderManagementMFE
 *
 * Note: AuthProviders is not needed here - authentication is handled by the Container.
 *
 * @param wrapWithRouter - If true, wraps children with BrowserRouter (for standalone development).
 *                         If false or undefined, no Router wrapper (for Module Federation remote loading).
 */

interface AppProvidersProps {
  children: ReactNode;
  wrapWithRouter?: boolean;
}

const AppProviders: FC<AppProvidersProps> = ({
  children,
  wrapWithRouter = false,
}) => {
  const queryClient = new QueryClient();

  const content = (
    <QueryClientProvider client={queryClient}>
      <KivunovaI18nProvider>
        <AlertBannerProvider>{children}</AlertBannerProvider>
      </KivunovaI18nProvider>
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
