// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import userEvent from "@testing-library/user-event";
import EditPurchaseOrderModal from "../EditPurchaseOrderModal";
import productsReducer from "../../../../store/slices/productSlice";
import { PurchaseOrder } from "../../types/purchaseOrder";
import { OrderStatus } from "../../enums/orderStatus";

// Mock data
const mockProducts = [
  { id: "PROD-001", name: "Product A", unit: "pcs", purchasePrice: 10 },
  { id: "PROD-002", name: "Product B", unit: "kg", purchasePrice: 20 },
  { id: "PROD-003", name: "Product C", unit: "box", purchasePrice: 15 }
];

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
  lineItems: [
    {
      id: "LINE-001",
      productId: "PROD-001",
      productName: "Product A",
      quantity: 5,
      unitPrice: 10,
      unit: "pcs",
      totalPrice: 50,
      itemEntries: []
    }
  ],
  subtotal: 50,
  totalAmount: 60,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z"
};

// Mock hooks
let mockMutateAsync = jest.fn();
let mockIsPending = false;

jest.mock("../../../../hooks/api/usePurchaseOrder", () => ({
  useUpdatePurchaseOrder: () => ({
    mutateAsync: mockMutateAsync,
    isPending: mockIsPending
  })
}));

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      products: productsReducer
    },
    preloadedState: {
      products: {
        productList: mockProducts,
        productDetail: undefined,
        ...initialState
      }
    }
  });
};

describe("EditPurchaseOrderModal", () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    mockMutateAsync = jest.fn().mockResolvedValue({});
    mockIsPending = false;
  });

  it("renders modal when open is true", () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    expect(screen.getByText("Edit Purchase Order")).toBeInTheDocument();
  });

  it("does not render modal when open is false", () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={false}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    expect(screen.queryByText("Edit Purchase Order")).not.toBeInTheDocument();
  });

  it("calls onClose when close button is clicked", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    const closeButton = screen.getByTestId("CloseIcon").closest("button");
    if (closeButton) {
      fireEvent.click(closeButton);
    }

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when cancel button is clicked", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    const cancelButton = screen.getByRole("button", { name: /Cancel/i });
    fireEvent.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("renders all form fields with pre-filled data", () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    expect(screen.getByLabelText(/Supplier/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/Expected Delivery Date/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Payment Terms/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Currency/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tax/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Shipping Cost/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Notes/i)).toBeInTheDocument();
  });

  it("pre-fills form with purchase order data", () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    const termsInput = screen.getByLabelText(
      /Payment Terms/i
    ) as HTMLInputElement;
    const taxInput = screen.getByLabelText(/Tax/i) as HTMLInputElement;
    const notesInput = screen.getByLabelText(/Notes/i) as HTMLTextAreaElement;

    expect(termsInput.value).toBe("Net 30");
    expect(taxInput.value).toBe("10");
    expect(notesInput.value).toBe("Test notes");
  });

  it("displays existing line items", () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    expect(screen.getByLabelText(/Product/i)).toBeInTheDocument();
    const quantityInput = screen.getByLabelText(
      /Quantity \(pcs\)/i
    ) as HTMLInputElement;
    expect(quantityInput.value).toBe("5");
  });

  it("adds a new line item when Add Item button is clicked", async () => {
    const store = createMockStore();
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    const addItemButton = screen.getByRole("button", { name: /Add Item/i });
    await user.click(addItemButton);

    await waitFor(() => {
      const productSelects = screen.getAllByLabelText(/Product/i);
      expect(productSelects).toHaveLength(2);
    });
  });

  it("removes a line item when delete button is clicked", async () => {
    const store = createMockStore();
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={{
            ...mockPurchaseOrder,
            lineItems: [
              {
                id: "LINE-001",
                productId: "PROD-001",
                productName: "Product A",
                quantity: 5,
                unitPrice: 10,
                unit: "pcs",
                totalPrice: 50,
                itemEntries: []
              },
              {
                id: "LINE-002",
                productId: "PROD-002",
                productName: "Product B",
                quantity: 3,
                unitPrice: 20,
                unit: "kg",
                totalPrice: 60,
                itemEntries: []
              }
            ]
          }}
        />
      </Provider>
    );

    const productSelects = screen.getAllByLabelText(/Product/i);
    expect(productSelects).toHaveLength(2);

    const deleteButtons = screen.getAllByTestId("DeleteOutlineIcon");
    await user.click(deleteButtons[0].closest("button")!);

    await waitFor(() => {
      const updatedProductSelects = screen.getAllByLabelText(/Product/i);
      expect(updatedProductSelects).toHaveLength(1);
    });
  });

  it("displays validation error when no line items exist", async () => {
    const store = createMockStore();

    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={{
            ...mockPurchaseOrder,
            lineItems: []
          }}
        />
      </Provider>
    );

    const submitButton = screen.getByRole("button", {
      name: /Update Order/i
    });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText("At least one line item is required")
      ).toBeInTheDocument();
    });
  });

  it("updates product details when product is changed", async () => {
    const store = createMockStore();
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    const productSelect = screen.getByLabelText(/Product/i);
    await user.click(productSelect);

    await waitFor(() => {
      const productOption = screen.getByRole("option", {
        name: /Product B \(kg\)/i
      });
      expect(productOption).toBeInTheDocument();
    });

    const productOption = screen.getByRole("option", {
      name: /Product B \(kg\)/i
    });
    await user.click(productOption);

    await waitFor(() => {
      const unitPriceInput = screen.getByLabelText(
        /Unit Price/i
      ) as HTMLInputElement;
      expect(unitPriceInput.value).toBe("20");
    });
  });

  it("updates form successfully with valid data", async () => {
    const store = createMockStore();
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    const termsInput = screen.getByLabelText(/Payment Terms/i);
    await user.clear(termsInput);
    await user.type(termsInput, "Net 60");

    const submitButton = screen.getByRole("button", {
      name: /Update Order/i
    });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledTimes(1);
      expect(mockMutateAsync).toHaveBeenCalledWith({
        input: expect.objectContaining({
          orderId: "PO-001",
          supplierId: "SUP-001",
          terms: "Net 60",
          lineItems: expect.arrayContaining([
            expect.objectContaining({
              productId: "PROD-001",
              quantity: 5,
              unitPrice: 10,
              totalPrice: 50
            })
          ])
        })
      });
    });

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  it("displays loading state during submission", () => {
    mockIsPending = true;
    const store = createMockStore();

    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    const submitButton = screen.getByRole("button", {
      name: /Update Order/i
    });

    expect(submitButton).toBeDisabled();
  });

  it("resets form when modal is reopened", async () => {
    const store = createMockStore();
    const { rerender } = render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    rerender(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={false}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    const updatedPO: PurchaseOrder = {
      ...mockPurchaseOrder,
      terms: "Net 90",
      notes: "Updated notes"
    };

    rerender(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={updatedPO}
        />
      </Provider>
    );

    await waitFor(() => {
      const termsInput = screen.getByLabelText(
        /Payment Terms/i
      ) as HTMLInputElement;
      const notesInput = screen.getByLabelText(/Notes/i) as HTMLTextAreaElement;

      expect(termsInput.value).toBe("Net 90");
      expect(notesInput.value).toBe("Updated notes");
    });
  });

  it("allows modifying line item quantity", async () => {
    const store = createMockStore();
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    const quantityInput = screen.getByLabelText(/Quantity \(pcs\)/i);
    await user.clear(quantityInput);
    await user.type(quantityInput, "10");

    await waitFor(() => {
      const input = screen.getByLabelText(
        /Quantity \(pcs\)/i
      ) as HTMLInputElement;
      expect(input.value).toBe("10");
    });
  });

  it("allows modifying line item unit price", async () => {
    const store = createMockStore();
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    const unitPriceInput = screen.getByLabelText(/Unit Price/i);
    await user.clear(unitPriceInput);
    await user.type(unitPriceInput, "25");

    await waitFor(() => {
      const input = screen.getByLabelText(/Unit Price/i) as HTMLInputElement;
      expect(input.value).toBe("25");
    });
  });

  it("displays error when line item has invalid data", async () => {
    const store = createMockStore();
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    const quantityInput = screen.getByLabelText(/Quantity \(pcs\)/i);
    await user.clear(quantityInput);

    const submitButton = screen.getByRole("button", {
      name: /Update Order/i
    });
    await user.click(submitButton);

    await waitFor(() => {
      const errorMessage =
        screen.queryByText(/Quantity is required/i) ||
        screen.queryByText(/Quantity must be a number/i);
      expect(errorMessage).toBeInTheDocument();
    });
  });

  it("handles multiple line items correctly", async () => {
    const store = createMockStore();

    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={{
            ...mockPurchaseOrder,
            lineItems: [
              {
                id: "LINE-001",
                productId: "PROD-001",
                productName: "Product A",
                quantity: 5,
                unitPrice: 10,
                unit: "pcs",
                totalPrice: 50,
                itemEntries: []
              },
              {
                id: "LINE-002",
                productId: "PROD-002",
                productName: "Product B",
                quantity: 3,
                unitPrice: 20,
                unit: "kg",
                totalPrice: 60,
                itemEntries: []
              }
            ]
          }}
        />
      </Provider>
    );

    const productSelects = screen.getAllByLabelText(/Product/i);
    expect(productSelects).toHaveLength(2);

    const quantityInputs = screen.getAllByLabelText(/Quantity/i);
    expect(quantityInputs).toHaveLength(2);

    const unitPriceInputs = screen.getAllByLabelText(/Unit Price/i);
    expect(unitPriceInputs).toHaveLength(2);
  });

  it("calculates total price correctly for line items", async () => {
    const store = createMockStore();
    const user = userEvent.setup();

    render(
      <Provider store={store}>
        <EditPurchaseOrderModal
          open={true}
          onClose={mockOnClose}
          purchaseOrder={mockPurchaseOrder}
        />
      </Provider>
    );

    const quantityInput = screen.getByLabelText(/Quantity \(pcs\)/i);
    await user.clear(quantityInput);
    await user.type(quantityInput, "10");

    const unitPriceInput = screen.getByLabelText(/Unit Price/i);
    await user.clear(unitPriceInput);
    await user.type(unitPriceInput, "15");

    const submitButton = screen.getByRole("button", {
      name: /Update Order/i
    });
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        input: expect.objectContaining({
          lineItems: expect.arrayContaining([
            expect.objectContaining({
              quantity: 10,
              unitPrice: 15,
              totalPrice: 150
            })
          ])
        })
      });
    });
  });
});
