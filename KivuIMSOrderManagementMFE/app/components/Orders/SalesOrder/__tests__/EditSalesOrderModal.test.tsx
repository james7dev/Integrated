// ---------------------------------------------------------------------------
// Mock @kivunova/kivufrontendcommon before any imports
// ---------------------------------------------------------------------------
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  captureSentryException: jest.fn()
}));

jest.mock("@mui/material/useMediaQuery", () => jest.fn(() => false));

// ---------------------------------------------------------------------------
// Hook mocks — matches what the component actually imports
// ---------------------------------------------------------------------------
let mockIsPending = false;
let mockMutateAsync = jest.fn();

jest.mock("../../../../hooks/api/useSalesOrder", () => ({
  useUpdateOrderCustomer: () => ({
    mutateAsync: mockMutateAsync,
    isPending: mockIsPending
  })
}));

const mockCustomerList = [
  { id: "CUST-001", name: "Alice Smith", phone: "555-1234" },
  { id: "CUST-002", name: "Bob Jones", phone: "" }
];
let mockFetchingCustomers = false;

jest.mock("../../../../hooks/api/useCustomer", () => ({
  useGetCustomerList: () => ({
    data: mockCustomerList,
    isLoading: mockFetchingCustomers
  })
}));

// ---------------------------------------------------------------------------
// Redux store mock
// ---------------------------------------------------------------------------
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";

const mockStore = configureStore({
  reducer: {
    user: () => ({
      userDetails: { companyId: "company-123" }
    })
  }
});

// ---------------------------------------------------------------------------
// Imports (after mocks)
// ---------------------------------------------------------------------------
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import EditSalesOrderModal from "../EditSalesOrderModal";
import { Order } from "../../types/salesOrder";
import { OrderStatus } from "../../enums/orderStatus";

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------
const mockOnClose = jest.fn();

const mockOrder: Order = {
  orderId: "order-001",
  orderNumber: "SO-2024-001",
  status: OrderStatus.PENDING_PAYMENT,
  customerId: "CUST-001",
  totalAmount: 500,
  createdAt: "2024-03-01T10:00:00.000Z",
  updatedAt: "2024-03-01T10:00:00.000Z"
};

const renderModal = (open = true, order = mockOrder) =>
  render(
    <Provider store={mockStore}>
      <EditSalesOrderModal
        open={open}
        onClose={mockOnClose}
        salesOrder={order}
      />
    </Provider>
  );

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("EditSalesOrderModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsPending = false;
    mockFetchingCustomers = false;
    mockMutateAsync = jest.fn().mockResolvedValue({});
  });

  // -------------------------------------------------------------------------
  // Visibility
  // -------------------------------------------------------------------------
  describe("visibility", () => {
    it("renders modal when open is true", () => {
      renderModal(true);
      expect(
        screen.getByRole("heading", { name: /Edit Order/i })
      ).toBeInTheDocument();
    });

    it("does not render modal content when open is false", () => {
      renderModal(false);
      expect(
        screen.queryByRole("heading", { name: /Edit Order/i })
      ).not.toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // Content display
  // -------------------------------------------------------------------------
  describe("content display", () => {
    it("displays the order number as read-only info", () => {
      renderModal();
      expect(screen.getByText(mockOrder.orderNumber)).toBeInTheDocument();
    });

    it("displays the order status as read-only info", () => {
      renderModal();
      expect(screen.getByText(mockOrder.status)).toBeInTheDocument();
    });

    it("renders the customer dropdown", () => {
      renderModal();
      expect(
        screen.getByLabelText(/Customer \(optional\)/i)
      ).toBeInTheDocument();
    });

    it("renders customer options in the dropdown", async () => {
      renderModal();
      fireEvent.mouseDown(screen.getByLabelText(/Customer \(optional\)/i));
      await waitFor(() => {
        expect(
          screen.getByRole("option", { name: "Alice Smith — 555-1234" })
        ).toBeInTheDocument();
        expect(
          screen.getByRole("option", { name: "Bob Jones" })
        ).toBeInTheDocument();
      });
    });

    it("renders the info note about scan flow for item changes", () => {
      renderModal();
      expect(screen.getByText(/scan flow/i)).toBeInTheDocument();
    });

    it("shows a loading indicator while customers are being fetched", () => {
      mockFetchingCustomers = true;
      renderModal();
      expect(screen.getByText(/Loading customers/i)).toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // Non-editable orders
  // -------------------------------------------------------------------------
  describe("non-editable orders", () => {
    it.each([OrderStatus.PAID, OrderStatus.COMPLETED, OrderStatus.CANCELLED])(
      "shows warning and disables form for %s status",
      (status) => {
        const lockedOrder: Order = { ...mockOrder, status };
        renderModal(true, lockedOrder);
        expect(screen.getByText(/no longer be edited/i)).toBeInTheDocument();
        expect(
          screen.getByRole("button", { name: /Save Changes/i })
        ).toBeDisabled();
      }
    );
  });

  // -------------------------------------------------------------------------
  // Close / cancel
  // -------------------------------------------------------------------------
  describe("close and cancel", () => {
    it("calls onClose when close icon button is clicked", () => {
      renderModal();
      const closeButton = screen
        .getAllByRole("button")
        .find((btn) => btn.querySelector('[data-testid="CloseIcon"]'));
      fireEvent.click(closeButton!);
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when Cancel button is clicked", () => {
      renderModal();
      fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  // -------------------------------------------------------------------------
  // Submission
  // -------------------------------------------------------------------------
  describe("form submission", () => {
    it("calls mutateAsync with correct data when a customer is selected", async () => {
      renderModal();

      fireEvent.mouseDown(screen.getByLabelText(/Customer \(optional\)/i));
      await waitFor(() => screen.getByText("Bob Jones"));
      fireEvent.click(screen.getByText("Bob Jones"));

      fireEvent.click(screen.getByRole("button", { name: /Save Changes/i }));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledTimes(1);
        expect(mockMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({
            orderId: mockOrder.orderId,
            customerId: "CUST-002"
          })
        );
      });
    });

    it("calls mutateAsync with null customerId when None is selected", async () => {
      renderModal();

      fireEvent.mouseDown(screen.getByLabelText(/Customer \(optional\)/i));
      await waitFor(() => screen.getByText(/None/i));
      fireEvent.click(screen.getByText(/None/i));

      fireEvent.click(screen.getByRole("button", { name: /Save Changes/i }));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({
            orderId: mockOrder.orderId,
            customerId: null
          })
        );
      });
    });

    it("calls onClose after successful submission", async () => {
      renderModal();

      fireEvent.click(screen.getByRole("button", { name: /Save Changes/i }));

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });
    });

    it("does not call onClose when submission fails", async () => {
      mockMutateAsync = jest.fn().mockRejectedValue(new Error("Server error"));
      renderModal();

      fireEvent.mouseDown(screen.getByLabelText(/Customer \(optional\)/i));
      await waitFor(() =>
        screen.getByRole("option", { name: "Alice Smith — 555-1234" })
      );
      fireEvent.click(
        screen.getByRole("option", { name: "Alice Smith — 555-1234" })
      );

      fireEvent.click(screen.getByRole("button", { name: /Save Changes/i }));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledTimes(1);
      });
      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  // -------------------------------------------------------------------------
  // Loading state
  // -------------------------------------------------------------------------
  describe("loading state", () => {
    it("disables Save Changes button while isPending is true", () => {
      mockIsPending = true;
      renderModal();
      expect(
        screen.getByRole("button", { name: /Save Changes/i })
      ).toBeDisabled();
    });

    it("disables Cancel button while isPending is true", () => {
      mockIsPending = true;
      renderModal();
      expect(screen.getByRole("button", { name: /Cancel/i })).toBeDisabled();
    });

    it("disables customer dropdown while isPending is true", () => {
      mockIsPending = true;
      renderModal();
      expect(
        screen
          .getByLabelText(/Customer \(optional\)/i)
          .closest("[aria-disabled]")
      ).toHaveAttribute("aria-disabled", "true");
    });
  });

  describe("form reset on reopen", () => {
    it("resets customer field when modal is reopened with an updated order", async () => {
      const { rerender } = renderModal(true);

      rerender(
        <Provider store={mockStore}>
          <EditSalesOrderModal
            open={false}
            onClose={mockOnClose}
            salesOrder={mockOrder}
          />
        </Provider>
      );

      const updatedOrder: Order = { ...mockOrder, customerId: "CUST-002" };
      rerender(
        <Provider store={mockStore}>
          <EditSalesOrderModal
            open={true}
            onClose={mockOnClose}
            salesOrder={updatedOrder}
          />
        </Provider>
      );

      await waitFor(() => {
        // The hidden input backing the MUI Select should reflect the new customerId
        const hiddenInput = document.querySelector(
          'input[name="customerId"]'
        ) as HTMLInputElement;
        expect(hiddenInput?.value).toBe("CUST-002");
      });
    });
  });
});
