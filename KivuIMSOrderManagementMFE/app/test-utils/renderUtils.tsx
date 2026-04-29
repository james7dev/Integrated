import React from "react";
import { render, RenderOptions } from "@testing-library/react";
import AppProviders from "../AppProviders";

/**
 * Custom render function that wraps components with AppProviders
 * This is useful for testing components that require context providers
 */
const renderWithProviders = (
  ui: React.ReactElement,
  options?: Omit<RenderOptions, "wrapper">
) => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => {
    return (
      <AppProviders wrapWithRouter={true} withAlertBanner={true}>
        {children}
      </AppProviders>
    );
  };

  return render(ui, { wrapper: Wrapper, ...options });
};

export * from "@testing-library/react";
export { renderWithProviders as render };
