// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import NoInvoiceFound from "../NoInvoiceFound";

describe("NoInvoiceFound", () => {
  it("renders empty state message", () => {
    render(<NoInvoiceFound />);

    expect(screen.getByText("No invoices found")).toBeInTheDocument();
    expect(
      screen.getByText(
        /Invoices are typically created from Purchase Orders or Sales Orders/i
      )
    ).toBeInTheDocument();
  });

  it("renders the title as a heading", () => {
    render(<NoInvoiceFound />);

    expect(
      screen.getByRole("heading", { name: /No invoices found/i })
    ).toBeInTheDocument();
  });

  it("renders view orders button when onAddClick is provided", () => {
    const onAddClick = jest.fn();
    render(<NoInvoiceFound onAddClick={onAddClick} />);

    expect(
      screen.getByRole("button", { name: /View Orders/i })
    ).toBeInTheDocument();
  });

  it("calls onAddClick when button is clicked", () => {
    const onAddClick = jest.fn();
    render(<NoInvoiceFound onAddClick={onAddClick} />);

    fireEvent.click(screen.getByRole("button", { name: /View Orders/i }));

    expect(onAddClick).toHaveBeenCalledTimes(1);
  });

  it("does not render button when onAddClick is not provided", () => {
    render(<NoInvoiceFound />);

    expect(
      screen.queryByRole("button", { name: /View Orders/i })
    ).not.toBeInTheDocument();
  });
});
