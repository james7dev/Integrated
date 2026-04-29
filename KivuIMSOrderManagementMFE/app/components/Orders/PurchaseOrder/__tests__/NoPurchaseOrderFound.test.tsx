// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback
  }),
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
}));

jest.mock("../AddPurchaseOrderModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean; onClose: () => void }) => (
    <div data-testid="mock-add-purchase-order-modal" data-open={open}>
      Mock Add Purchase Order Modal
    </div>
  )
}));

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import NoPurchaseOrderFound from "../NoPurchaseOrderFound";

describe("NoPurchaseOrderFound", () => {
  it("renders no purchase orders message", () => {
    render(<NoPurchaseOrderFound />);

    expect(screen.getByText("No purchase orders found")).toBeInTheDocument();
    expect(
      screen.getByText(/It looks like there are no purchase orders yet/i)
    ).toBeInTheDocument();
  });

  it("renders create purchase order button", () => {
    render(<NoPurchaseOrderFound />);

    const button = screen.getByRole("button", {
      name: /Create Purchase Order/i
    });
    expect(button).toBeInTheDocument();
  });
});
