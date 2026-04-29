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

jest.mock("@mui/material/useMediaQuery", () => jest.fn(() => false));

// ---------------------------------------------------------------------------
// Hook mock — matches what the component actually imports
// ---------------------------------------------------------------------------
let mockIsPending = false;
const mockMutateAsync = jest.fn();

jest.mock("../../../hooks/api/useInvoice", () => ({
  useRecordPayment: () => ({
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
import CreateReceiptModal from "../CreateReceiptModal";
import { Invoice } from "../../Invoice/types/invoice";
import { InvoiceStatus } from "../../Invoice/enums/invoice";

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------
const mockOnClose = jest.fn();

const mockInvoice: Invoice = {
  invoiceId: "inv-001",
  invoiceNumber: "INV-2024-001",
  orderNumber: "SO-001",
  customerId: "CUST-1",
  totalAmount: 500,
  paidAmount: 200,
  remainingAmount: 300,
  status: InvoiceStatus.PARTIAL_PAID,
  issueDate: "2024-03-01",
  createdAt: "2024-03-01T10:00:00.000Z"
};

const renderModal = (open = true, invoice = mockInvoice) =>
  render(
    <CreateReceiptModal open={open} onClose={mockOnClose} invoice={invoice} />
  );

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("CreateReceiptModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsPending = false;
    mockMutateAsync.mockResolvedValue({});
  });

  // -------------------------------------------------------------------------
  // Visibility
  // -------------------------------------------------------------------------
  describe("visibility", () => {
    it("renders modal when open is true", () => {
      renderModal(true);
      expect(
        screen.getByRole("heading", { name: /Record Payment/i })
      ).toBeInTheDocument();
    });

    it("does not render modal content when open is false", () => {
      renderModal(false);
      expect(
        screen.queryByRole("heading", { name: /Record Payment/i })
      ).not.toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // Content / info display
  // -------------------------------------------------------------------------
  describe("info display", () => {
    it("displays invoice number in subtitle", () => {
      renderModal();
      expect(
        screen.getByText(new RegExp(mockInvoice.invoiceNumber))
      ).toBeInTheDocument();
    });

    it("displays remaining amount in subtitle", () => {
      renderModal();
      expect(
        screen.getByText(new RegExp(String(mockInvoice.remainingAmount)))
      ).toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // Form fields
  // -------------------------------------------------------------------------
  describe("form fields", () => {
    it("renders all form fields", () => {
      renderModal();
      expect(screen.getByLabelText(/Amount/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Payment Method/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Reference/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Payment Date/i)).toBeInTheDocument();
    });

    it("pre-fills amount with invoice remainingAmount", () => {
      renderModal();
      expect(screen.getByLabelText(/Amount/i)).toHaveValue(
        mockInvoice.remainingAmount
      );
    });

    it("pre-fills payment date with today's date", () => {
      renderModal();
      const today = new Date().toISOString().split("T")[0];
      expect(screen.getByLabelText(/Payment Date/i)).toHaveValue(today);
    });
  });

  // -------------------------------------------------------------------------
  // Close / cancel
  // -------------------------------------------------------------------------
  describe("close and cancel", () => {
    it("calls onClose when close icon button is clicked", () => {
      renderModal();
      fireEvent.click(screen.getByRole("button", { name: /Close/i }));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when cancel button is clicked", () => {
      renderModal();
      fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  // -------------------------------------------------------------------------
  // Validation
  // -------------------------------------------------------------------------
  describe("validation", () => {
    it("shows validation error when payment method is empty on submit", async () => {
      renderModal();
      // Clear payment method then submit
      fireEvent.change(screen.getByLabelText(/Payment Method/i), {
        target: { value: "" }
      });
      fireEvent.click(screen.getByRole("button", { name: /Record Payment/i }));
      await waitFor(() => {
        expect(
          screen.getByText(/Payment method is required/i)
        ).toBeInTheDocument();
      });
    });

    it("shows validation error when amount exceeds remaining balance", async () => {
      renderModal();
      fireEvent.change(screen.getByLabelText(/Amount/i), {
        target: { value: "9999" }
      });
      fireEvent.click(screen.getByRole("button", { name: /Record Payment/i }));
      await waitFor(() => {
        expect(
          screen.getByText(/Amount exceeds remaining balance/i)
        ).toBeInTheDocument();
      });
    });

    it("shows validation error when amount is negative", async () => {
      renderModal();
      fireEvent.change(screen.getByLabelText(/Amount/i), {
        target: { value: "-10" }
      });
      fireEvent.click(screen.getByRole("button", { name: /Record Payment/i }));
      await waitFor(() => {
        expect(
          screen.getByText(/Amount must be positive/i)
        ).toBeInTheDocument();
      });
    });
  });

  // -------------------------------------------------------------------------
  // Submission
  // -------------------------------------------------------------------------
  describe("form submission", () => {
    it("calls mutateAsync with correct data on valid submit", async () => {
      renderModal();

      fireEvent.change(screen.getByLabelText(/Payment Method/i), {
        target: { value: "CASH" }
      });
      fireEvent.click(screen.getByRole("button", { name: /Record Payment/i }));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledTimes(1);
        expect(mockMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({
            invoiceId: mockInvoice.invoiceId,
            amount: mockInvoice.remainingAmount,
            paymentMethod: "CASH"
          })
        );
      });
    });

    it("calls onClose after successful submission", async () => {
      renderModal();

      fireEvent.change(screen.getByLabelText(/Payment Method/i), {
        target: { value: "CASH" }
      });
      fireEvent.click(screen.getByRole("button", { name: /Record Payment/i }));

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });
    });

    it("does not call onClose when submission fails", async () => {
      mockMutateAsync.mockRejectedValue(new Error("Network error"));
      renderModal();

      fireEvent.change(screen.getByLabelText(/Payment Method/i), {
        target: { value: "CASH" }
      });
      fireEvent.click(screen.getByRole("button", { name: /Record Payment/i }));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledTimes(1);
      });
      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it("shows loading state while submission is in progress", () => {
      mockIsPending = true;
      renderModal();
      // LoadingButton disables itself while loading
      const submitButton = screen.getByRole("button", {
        name: /Record Payment/i
      });
      expect(submitButton).toBeDisabled();
    });
  });

  // -------------------------------------------------------------------------
  // Reset on reopen
  // -------------------------------------------------------------------------
  describe("form reset", () => {
    it("resets form fields when modal is reopened", () => {
      const { rerender } = renderModal(true);

      // Dirty the paymentMethod field
      fireEvent.change(screen.getByLabelText(/Payment Method/i), {
        target: { value: "WIRE" }
      });

      // Close then reopen
      rerender(
        <CreateReceiptModal
          open={false}
          onClose={mockOnClose}
          invoice={mockInvoice}
        />
      );
      rerender(
        <CreateReceiptModal
          open={true}
          onClose={mockOnClose}
          invoice={mockInvoice}
        />
      );

      expect(screen.getByLabelText(/Payment Method/i)).toHaveValue("");
    });
  });
});
