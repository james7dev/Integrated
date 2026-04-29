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

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import DeletePurchaseOrderModal from "../DeletePurchaseOrderModal";
import { PurchaseOrder } from "../../types/purchaseOrder";
import { OrderStatus } from "../../enums/orderStatus";

const mockPurchaseOrder: PurchaseOrder = {
  id: "PO-001",
  documentNumber: "PO-2024-001",
  companyId: "COMPANY-001",
  createdBy: "USER-001",
  supplierId: "SUP-001",
  supplierName: "ABC Suppliers Inc.",
  expectedDeliveryDate: "2024-12-31",
  terms: "Net 30",
  tax: 10,
  shippingCost: 50,
  currency: "USD",
  notes: "Test notes",
  status: OrderStatus.PENDING,
  lineItems: [],
  subtotal: 50,
  totalAmount: 60,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z"
};

describe("DeletePurchaseOrderModal", () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders modal when open is true", () => {
    render(
      <DeletePurchaseOrderModal
        open={true}
        onClose={mockOnClose}
        purchaseOrder={mockPurchaseOrder}
      />
    );

    expect(
      screen.getByText("Do you really want to delete this purchase order?")
    ).toBeInTheDocument();
  });

  it("does not render modal when open is false", () => {
    render(
      <DeletePurchaseOrderModal
        open={false}
        onClose={mockOnClose}
        purchaseOrder={mockPurchaseOrder}
      />
    );

    expect(
      screen.queryByText("Do you really want to delete this purchase order?")
    ).not.toBeInTheDocument();
  });

  it("displays the purchase order document number", () => {
    render(
      <DeletePurchaseOrderModal
        open={true}
        onClose={mockOnClose}
        purchaseOrder={mockPurchaseOrder}
      />
    );

    expect(screen.getByText(/PO-2024-001/i)).toBeInTheDocument();
  });

  it("displays the cannot be undone warning", () => {
    render(
      <DeletePurchaseOrderModal
        open={true}
        onClose={mockOnClose}
        purchaseOrder={mockPurchaseOrder}
      />
    );

    expect(
      screen.getByText("This action cannot be undone.")
    ).toBeInTheDocument();
  });

  it("calls onClose when No button is clicked", () => {
    render(
      <DeletePurchaseOrderModal
        open={true}
        onClose={mockOnClose}
        purchaseOrder={mockPurchaseOrder}
      />
    );

    const noButton = screen.getByRole("button", { name: /No/i });
    fireEvent.click(noButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when Yes button is clicked", () => {
    render(
      <DeletePurchaseOrderModal
        open={true}
        onClose={mockOnClose}
        purchaseOrder={mockPurchaseOrder}
      />
    );

    const yesButton = screen.getByRole("button", { name: /Yes/i });
    fireEvent.click(yesButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("renders both No and Yes buttons", () => {
    render(
      <DeletePurchaseOrderModal
        open={true}
        onClose={mockOnClose}
        purchaseOrder={mockPurchaseOrder}
      />
    );

    expect(screen.getByRole("button", { name: /No/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Yes/i })).toBeInTheDocument();
  });
});
