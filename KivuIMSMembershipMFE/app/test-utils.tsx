import React, { ReactElement } from "react";
import { render, RenderOptions } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  AlertBannerProvider,
  KivunovaI18nProvider,
} from "@kivunova/kivufrontendcommon";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import type { RootState } from "./store/store";
import userSlice from "./store/slices/userSlice";
import productSlice from "./store/slices/productSlice";
import planSlice from "./store/slices/planSlice";
import subscriptionSlice from "./store/slices/subscriptionSlice";

const theme = createTheme();

/**
 * Custom render function that wraps components with all necessary providers for testing
 */
export function renderWithProviders(
  ui: ReactElement,
  {
    preloadedState = {},
    withRouter = true,
    ...renderOptions
  }: RenderOptions & {
    preloadedState?: Partial<RootState>;
    withRouter?: boolean;
  } = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  // Create a fresh store for each test with optional preloaded state
  const store = configureStore({
    reducer: {
      user: userSlice,
      products: productSlice,
      plans: planSlice,
      subscriptions: subscriptionSlice,
    },
    preloadedState,
  });

  function Wrapper({ children }: { children: React.ReactNode }) {
    const content = (
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider theme={theme}>
            <KivunovaI18nProvider>
              <AlertBannerProvider>{children}</AlertBannerProvider>
            </KivunovaI18nProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </Provider>
    );

    return withRouter ? <BrowserRouter>{content}</BrowserRouter> : content;
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

// Re-export everything from React Testing Library
export * from "@testing-library/react";
export { default as userEvent } from "@testing-library/user-event";
