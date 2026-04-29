// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    PORTAL_PREFIX: "portal",
    PAGE_PORTAL_ORDERS_SALES_LIST: "orders/sales",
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

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import NoSalesOrderDetailFound from "../NoSalesOrderDetailFound";

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

const renderComponent = () =>
  render(
    <MemoryRouter>
      <NoSalesOrderDetailFound />
    </MemoryRouter>
  );

describe("NoSalesOrderDetailFound", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders sales order not found message", () => {
    renderComponent();

    expect(screen.getByText("Sales Order not found")).toBeInTheDocument();
    expect(
      screen.getByText(
        /The sales order you're looking for doesn't exist or has been removed/i
      )
    ).toBeInTheDocument();
  });

  it("renders back to sales orders button", () => {
    renderComponent();

    const button = screen.getByRole("button", {
      name: /Back to Sales Order List/i
    });
    expect(button).toBeInTheDocument();
  });

  it("navigates to sales order list when back button is clicked", () => {
    renderComponent();

    fireEvent.click(
      screen.getByRole("button", { name: /Back to Sales Order List/i })
    );

    expect(mockNavigate).toHaveBeenCalledWith("/portal/orders/sales");
  });
});
