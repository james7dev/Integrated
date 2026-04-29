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

jest.mock("../AddSalesOrderModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean; onClose: () => void }) => (
    <div data-testid="mock-add-sales-order-modal" data-open={open}>
      Mock Add Sales Order Modal
    </div>
  )
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import NoSalesOrderFound from "../NoSalesOrderFound";

describe("NoSalesOrderFound", () => {
  it("renders no sales orders message", () => {
    render(<NoSalesOrderFound />);

    expect(screen.getByText("No sales orders found")).toBeInTheDocument();
    expect(
      screen.getByText(/It looks like there are no sales orders yet/i)
    ).toBeInTheDocument();
  });

  it("renders create sales order button", () => {
    render(<NoSalesOrderFound />);

    const button = screen.getByRole("button", {
      name: /Create Sales Order/i
    });
    expect(button).toBeInTheDocument();
  });

  it("opens the add sales order modal when button is clicked", () => {
    render(<NoSalesOrderFound />);

    const modal = screen.getByTestId("mock-add-sales-order-modal");
    expect(modal).toHaveAttribute("data-open", "false");

    fireEvent.click(
      screen.getByRole("button", { name: /Create Sales Order/i })
    );

    expect(modal).toHaveAttribute("data-open", "true");
  });
});
