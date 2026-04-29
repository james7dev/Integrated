import React, { type ReactElement, useContext } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  AlertBannerProvider,
  KivunovaI18nProvider
} from "@kivunova/kivufrontendcommon";
import AuthProvider from "../providers/AuthProvider";
import MembershipProvider from "../providers/MembershipProvider";
import MembershipContext from "../context/membershipContext";

const queryClient = new QueryClient();

// Connector to pass membership updates from Auth to Membership (same as AppProviders)
const AuthConnector = ({ children }: { children: React.ReactNode }) => {
  const { updateMembershipStatus } = useContext(MembershipContext);

  return (
    <AuthProvider onMembershipUpdate={updateMembershipStatus}>
      {children}
    </AuthProvider>
  );
};

const AllProviders = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>
    <QueryClientProvider client={queryClient}>
      <KivunovaI18nProvider>
        <AlertBannerProvider>
          <MembershipProvider>
            <AuthConnector>{children}</AuthConnector>
          </MembershipProvider>
        </AlertBannerProvider>
      </KivunovaI18nProvider>
    </QueryClientProvider>
  </BrowserRouter>
);

export const renderWithProviders = (
  ui: ReactElement,
  options?: Omit<RenderOptions, "wrapper">
) => render(ui, { wrapper: AllProviders, ...options });
