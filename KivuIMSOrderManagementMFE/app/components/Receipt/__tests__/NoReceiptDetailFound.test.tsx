// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    BRAND_COLOR: "#1976d2",
    PORTAL_PREFIX: "portal",
    PAGE_PORTAL_FINANCE_RECEIPTS_LIST: "finance/receipts",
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
import NoReceiptDetailFound from "../NoReceiptDetailFound";

const renderComponent = () =>
  render(
    <MemoryRouter>
      <NoReceiptDetailFound />
    </MemoryRouter>
  );

describe("NoReceiptDetailFound", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders receipt not found message", () => {
    renderComponent();

    expect(screen.getByText("Receipt not found")).toBeInTheDocument();
  });

  it("renders the title as a heading", () => {
    renderComponent();

    expect(
      screen.getByRole("heading", { name: /Receipt not found/i })
    ).toBeInTheDocument();
  });

  it("renders helpful description", () => {
    renderComponent();

    expect(
      screen.getByText(
        /The receipt you're looking for doesn't exist or has been removed/i
      )
    ).toBeInTheDocument();
  });

  it("renders back to receipts button", () => {
    renderComponent();

    expect(
      screen.getByRole("button", { name: /Back to Receipts/i })
    ).toBeInTheDocument();
  });

  it("navigates to receipts list when back button is clicked", () => {
    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: /Back to Receipts/i }));

    expect(mockNavigate).toHaveBeenCalledWith(
      expect.stringContaining("finance/receipts")
    );
  });
});
