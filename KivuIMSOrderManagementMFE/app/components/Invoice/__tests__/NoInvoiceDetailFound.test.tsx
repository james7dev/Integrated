// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    PAGE_PORTAL_ORDERS_INVOICES_LIST: "orders/invoices",
    PORTAL_PREFIX: "portal",
    KivuI18nContext: React.createContext({
      language: "en",
      defaultLang: "en"
    }),
    localizedPath: (path: string) => path,
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    }),
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
  };
});

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import NoInvoiceDetailFound from "../NoInvoiceDetailFound";

const renderComponent = () =>
  render(
    <MemoryRouter>
      <NoInvoiceDetailFound />
    </MemoryRouter>
  );

describe("NoInvoiceDetailFound", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders not found message", () => {
    renderComponent();

    expect(screen.getByText("Invoice not found")).toBeInTheDocument();
    expect(
      screen.getByText(
        /The invoice you're looking for doesn't exist or has been removed/i
      )
    ).toBeInTheDocument();
  });

  it("renders the title as a heading", () => {
    renderComponent();

    expect(
      screen.getByRole("heading", { name: /Invoice not found/i })
    ).toBeInTheDocument();
  });

  it("renders back to list button", () => {
    renderComponent();

    expect(
      screen.getByRole("button", { name: /Back to Invoice List/i })
    ).toBeInTheDocument();
  });

  it("navigates to invoice list when back button is clicked", () => {
    renderComponent();

    fireEvent.click(
      screen.getByRole("button", { name: /Back to Invoice List/i })
    );

    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining("orders/invoices")
    );
  });
});
