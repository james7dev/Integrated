// ---------------------------------------------------------------------------
// Mock @kivunova/kivufrontendcommon before any imports
// ---------------------------------------------------------------------------
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
}));

// ---------------------------------------------------------------------------
// Hook mock — matches what the component actually imports
// ---------------------------------------------------------------------------
let mockIsPending = false;
const mockMutateAsync = jest.fn();

jest.mock("../../../hooks/api/useInvoice", () => ({
  useIssueInvoice: () => ({
    mutateAsync: mockMutateAsync,
    isPending: mockIsPending
  })
}));

// ---------------------------------------------------------------------------
// Imports (after mocks)
// ---------------------------------------------------------------------------
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import CreateInvoiceModal from "../CreateInvoiceModal";
import { OrderStatus } from "../../Orders/enums/orderStatus";
import type { Order } from "../../Orders/types/salesOrder";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const mockOnClose = jest.fn();

const mockOrderWithValidItems: Order = {
  orderId: "order-123",
  orderNumber: "ORD-001",
  companyId: "company-1",
  storeId: "store-1",
  status: OrderStatus.OFFER_ACCEPTED,
  subtotalAmount: 100,
  taxAmount: 10,
  totalAmount: 110,
  customerId: null,
  items: [
    {
      itemId: "item-1",
      quantity: 1,
      unitPrice: 100,
      lineTotal: 100,
      detail: null
    }
  ],
  createdAt: "2024-01-01",
  updatedAt: "2024-01-01"
};

const defaultProps = {
  open: true,
  onClose: mockOnClose,
  orderId: "order-123",
  orderStatus: OrderStatus.OFFER_ACCEPTED,
  order: mockOrderWithValidItems
};

const renderComponent = (props: Partial<typeof defaultProps> = {}) =>
  render(<CreateInvoiceModal {...defaultProps} {...props} />);

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("CreateInvoiceModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsPending = false;
    mockMutateAsync.mockResolvedValue({});
  });

  describe("visibility", () => {
    it("renders dialog when open is true", () => {
      renderComponent();
      expect(
        screen.getByRole("heading", { name: "Issue Invoice" })
      ).toBeInTheDocument();
    });

    it("does not render dialog when open is false", () => {
      renderComponent({ open: false });
      expect(
        screen.queryByRole("heading", { name: "Issue Invoice" })
      ).not.toBeInTheDocument();
    });
  });

  describe("basic rendering", () => {
    it("renders the orderId in the content", () => {
      renderComponent();
      expect(screen.getByText(/order-123/)).toBeInTheDocument();
    });

    it("renders confirmation copy", () => {
      renderComponent();
      expect(
        screen.getByText(/Create an invoice for this order/i)
      ).toBeInTheDocument();
    });

    it("renders Cancel and Issue Invoice actions", () => {
      renderComponent();
      expect(
        screen.getByRole("button", { name: /Cancel/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /^Issue Invoice$/i })
      ).toBeInTheDocument();
    });

    it("renders the close icon button", () => {
      renderComponent();
      expect(
        screen.getByRole("button", { name: /Close/i })
      ).toBeInTheDocument();
    });
  });

  describe("canIssueInvoice", () => {
    it("enables Issue Invoice for OFFER_ACCEPTED", () => {
      renderComponent({ orderStatus: OrderStatus.OFFER_ACCEPTED });
      expect(
        screen.getByRole("button", { name: /^Issue Invoice$/i })
      ).not.toBeDisabled();
    });

    it("does NOT show warning for OFFER_ACCEPTED", () => {
      renderComponent({ orderStatus: OrderStatus.OFFER_ACCEPTED });
      expect(
        screen.queryByText(/Invoice can only be issued/i)
      ).not.toBeInTheDocument();
    });

    const blockedStatuses = [
      OrderStatus.DRAFT,
      OrderStatus.OFFER_SUGGESTED,
      OrderStatus.PENDING_PAYMENT,
      OrderStatus.PAID,
      OrderStatus.CANCELLED,
      OrderStatus.COMPLETED
    ];

    blockedStatuses.forEach((status) => {
      it(`disables Issue Invoice for status: ${status}`, () => {
        renderComponent({ orderStatus: status });
        expect(
          screen.getByRole("button", { name: /^Issue Invoice$/i })
        ).toBeDisabled();
      });

      it(`shows status warning for status: ${status}`, () => {
        renderComponent({ orderStatus: status });
        expect(
          screen.getByText(/Invoice can only be issued/i)
        ).toBeInTheDocument();
      });
    });
  });

  describe("user interactions", () => {
    it("calls onClose when Cancel is clicked", () => {
      renderComponent();
      fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when the close icon button is clicked", () => {
      renderComponent();
      fireEvent.click(screen.getByRole("button", { name: /Close/i }));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("calls mutateAsync with today issue date on confirm", async () => {
      renderComponent();
      const today = new Date().toISOString().split("T")[0];

      fireEvent.click(screen.getByRole("button", { name: /^Issue Invoice$/i }));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith({
          orderId: "order-123",
          issueDate: today
        });
      });
    });

    it("calls onClose after successful submission", async () => {
      renderComponent();

      fireEvent.click(screen.getByRole("button", { name: /^Issue Invoice$/i }));

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });
    });

    it("does NOT call mutateAsync when confirm is disabled", async () => {
      renderComponent({ orderStatus: OrderStatus.DRAFT });

      fireEvent.click(screen.getByRole("button", { name: /^Issue Invoice$/i }));

      await waitFor(() => {
        expect(mockMutateAsync).not.toHaveBeenCalled();
      });
    });
  });

  describe("loading state", () => {
    it("renders Issue Invoice button while pending", () => {
      mockIsPending = true;
      renderComponent();
      expect(
        screen.getByRole("button", { name: /^Issue Invoice$/i })
      ).toBeInTheDocument();
    });
  });
});
