// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    BRAND_COLOR: "#1976d2",
    PORTAL_PREFIX: "portal",
    PAGE_PORTAL_ORDERS_PAYMENTS_LIST: "orders/payments",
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
import NoPaymentDetailFound from "../NoPaymentDetailFound";

const renderComponent = () =>
  render(
    <MemoryRouter>
      <NoPaymentDetailFound />
    </MemoryRouter>
  );

describe("NoPaymentDetailFound", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders payment not found message", () => {
    renderComponent();

    expect(screen.getByText("Payment not found")).toBeInTheDocument();
    expect(
      screen.getByText(/The payment you're looking for doesn't exist/i)
    ).toBeInTheDocument();
  });

  it("renders the title as a heading", () => {
    renderComponent();

    expect(
      screen.getByRole("heading", { name: /Payment not found/i })
    ).toBeInTheDocument();
  });

  it("renders back to payments button", () => {
    renderComponent();

    expect(
      screen.getByRole("button", { name: /Back to Payments/i })
    ).toBeInTheDocument();
  });

  it("navigates to payments list when back button is clicked", () => {
    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: /Back to Payments/i }));

    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining("orders/payments")
    );
  });
});
