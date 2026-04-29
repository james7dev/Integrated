// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import NoPaymentFound from "../NoPaymentFound";

describe("NoPaymentFound", () => {
  it("renders no payment found message", () => {
    render(<NoPaymentFound />);

    expect(screen.getByText("No payments found")).toBeInTheDocument();
    expect(
      screen.getByText("Payments are typically created from Invoices.")
    ).toBeInTheDocument();
  });

  it("renders the title as a heading", () => {
    render(<NoPaymentFound />);

    expect(
      screen.getByRole("heading", { name: /No payments found/i })
    ).toBeInTheDocument();
  });
});
