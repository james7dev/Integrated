// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    PORTAL_PREFIX: "portal",
    PAGE_PORTAL_ORDERS_PURCHASE_LIST: "orders/purchase",
    KivuI18nContext: React.createContext({
      language: "en",
      defaultLang: "en"
    }),
    localizedPath: jest.fn((path: string) => `/${path}`),
    useKivunovaTranslation: () => ({
      t: (key: string, fallback: string) => fallback
    }),
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
  };
});

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BrowserRouter } from "react-router-dom";
import NoPurchaseOrderDetailFound from "../NoPurchaseOrderDetailFound";

describe("NoPurchaseOrderDetailFound", () => {
  it("renders purchase order not found message", () => {
    render(
      <BrowserRouter>
        <NoPurchaseOrderDetailFound />
      </BrowserRouter>
    );

    expect(screen.getByText("Purchase Order not found")).toBeInTheDocument();
    expect(
      screen.getByText(
        /The purchase order you're looking for doesn't exist or has been removed/i
      )
    ).toBeInTheDocument();
  });

  it("renders back to purchase orders button", () => {
    render(
      <BrowserRouter>
        <NoPurchaseOrderDetailFound />
      </BrowserRouter>
    );

    const button = screen.getByRole("button", {
      name: /Back to Purchase Orders/i
    });
    expect(button).toBeInTheDocument();
  });
});
