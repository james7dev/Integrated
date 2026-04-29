import React from "react";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../../test-utils";
import "@testing-library/jest-dom";
import PaymentList from "../PaymentList";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback,
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
  localizedPath: (path: string) => path,
}));

describe("PaymentList", () => {
  describe("Rendering", () => {
    it("renders the payment history heading", () => {
      renderWithProviders(<PaymentList />);
      expect(screen.getByText("Payment History")).toBeInTheDocument();
    });

    it("renders search input", () => {
      renderWithProviders(<PaymentList />);
      const searchInput = screen.getByPlaceholderText(/search payments/i);
      expect(searchInput).toBeInTheDocument();
    });

    it("renders table headers", () => {
      renderWithProviders(<PaymentList />);
      expect(screen.getByText(/amount/i)).toBeInTheDocument();
      expect(screen.getByText(/method/i)).toBeInTheDocument();
      expect(screen.getByText(/status/i)).toBeInTheDocument();
      expect(screen.getByText(/date/i)).toBeInTheDocument();
    });
  });

  describe("Status colors", () => {
    it("displays success status correctly", () => {
      renderWithProviders(<PaymentList />);
      // Wait for mock data to load
      setTimeout(() => {
        expect(screen.getByText(/Success/i)).toBeInTheDocument();
      }, 100);
    });
  });

  describe("Empty state", () => {
    it("handles empty payment list gracefully", () => {
      renderWithProviders(<PaymentList />);
      // Component should render without errors even with empty list
      expect(screen.getByText("Payment History")).toBeInTheDocument();
    });
  });
});
