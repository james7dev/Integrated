// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback
  })
}));

import React from "react";
import {
  render,
  screen,
  waitFor,
  fireEvent,
  within
} from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import AddPurchaseOrderModal from "../AddPurchaseOrderModal";
import productsReducer from "../../../../store/slices/productSlice";
import { SampleSuppliers } from "../../constants";

// Mock data
const mockProducts = [
  { id: "PROD-001", name: "Product A" },
  { id: "PROD-002", name: "Product B" },
  { id: "PROD-003", name: "Product C" }
];

// Mock hooks
let mockMutateAsync = jest.fn();
let mockIsPending = false;

jest.mock("../../../../hooks/api/usePurchaseOrder", () => ({
  useCreatePurchaseOrder: () => ({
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

// Helper: select a value from a MUI Select by its label text
const selectMuiOption = async (
  labelText: string | RegExp,
  optionText: string | RegExp
) => {
  const selectEl = screen.getByLabelText(labelText);
  fireEvent.mouseDown(selectEl);

  const listbox = await screen.findByRole("listbox");
  const option = within(listbox).getByText(optionText);
  fireEvent.click(option);
};

describe("AddPurchaseOrderModal", () => {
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
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    expect(screen.getByText("Create Purchase Order")).toBeInTheDocument();
  });

  it("does not render modal when open is false", () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={false} onClose={mockOnClose} />
      </Provider>
    );

    expect(screen.queryByText("Create Purchase Order")).not.toBeInTheDocument();
  });

  it("calls onClose when close button is clicked", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    const closeButton = screen.getByRole("button", { name: /close/i });
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when cancel button is clicked", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    const cancelButton = screen.getByRole("button", { name: /Cancel/i });
    fireEvent.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("renders all form fields", () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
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

  it("displays validation error when supplier is not selected", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Create Order/i }));

    await waitFor(() => {
      expect(screen.getByText("Supplier ID is required")).toBeInTheDocument();
    });
  });

  it("displays validation error when no line items are added", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Create Order/i }));

    await waitFor(() => {
      expect(
        screen.getByText("At least one line item is required")
      ).toBeInTheDocument();
    });
  });

  it("adds a line item when Add Item button is clicked", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Add Item/i }));

    await waitFor(() => {
      expect(screen.getByText("Item 1")).toBeInTheDocument();
    });
  });

  it("removes a line item when delete button is clicked", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Add Item/i }));

    await waitFor(() => {
      expect(screen.getByText("Item 1")).toBeInTheDocument();
    });

    const deleteButton = screen.getAllByRole("button").find((button) => {
      const svg = button.querySelector("svg");
      return svg?.getAttribute("data-testid") === "DeleteOutlineIcon";
    });

    if (deleteButton) {
      fireEvent.click(deleteButton);
    }

    await waitFor(() => {
      expect(screen.queryByText("Item 1")).not.toBeInTheDocument();
    });
  });

  it("displays no line items message when no items are added", () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    expect(
      screen.getByText(
        /No line items added. Click "Add Item" to add products./i
      )
    ).toBeInTheDocument();
  });

  it("displays line item validation errors", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Add Item/i }));
    fireEvent.click(screen.getByRole("button", { name: /Create Order/i }));

    await waitFor(() => {
      expect(screen.getByText("Product is required")).toBeInTheDocument();
    });
  });

  it("calculates and displays line item total", async () => {
    const store = createMockStore();

    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Add Item/i }));

    await waitFor(() => {
      expect(screen.getByText("Item 1")).toBeInTheDocument();
    });

    fireEvent.change(screen.getByLabelText(/Quantity/i), {
      target: { value: "5" }
    });
    fireEvent.change(screen.getByLabelText(/Unit Price/i), {
      target: { value: "10.50" }
    });

    await waitFor(() => {
      expect(screen.getByText(/Total: \$52.50/i)).toBeInTheDocument();
    });
  });

  it("submits form successfully with valid data", async () => {
    const store = createMockStore();

    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    // Select supplier: open MUI dropdown via mouseDown, then click option
    const firstActiveSupplier = SampleSuppliers.filter(
      (s) => s.status !== "DELETED"
    )[0];
    await selectMuiOption(/Supplier/i, firstActiveSupplier.name);

    // Add line item
    fireEvent.click(screen.getByRole("button", { name: /Add Item/i }));

    await waitFor(() => {
      expect(screen.getByText("Item 1")).toBeInTheDocument();
    });

    // Select product from line item dropdown
    await selectMuiOption(/Product/i, /Product A/i);

    // Fill in quantity and unit price
    fireEvent.change(screen.getByLabelText(/Quantity/i), {
      target: { value: "5" }
    });
    fireEvent.change(screen.getByLabelText(/Unit Price/i), {
      target: { value: "10" }
    });

    // Submit
    fireEvent.click(screen.getByRole("button", { name: /Create Order/i }));

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledTimes(1);
    });

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  }, 10000);

  it("displays loading state during submission", async () => {
    mockIsPending = true;
    const store = createMockStore();

    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    expect(
      screen.getByRole("button", { name: /Create Order/i })
    ).toBeDisabled();
  });

  it("renders product dropdown with products from store", async () => {
    const store = createMockStore();

    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    fireEvent.click(screen.getByRole("button", { name: /Add Item/i }));

    await waitFor(() => {
      expect(screen.getByLabelText(/Product/i)).toBeInTheDocument();
    });
  });

  it("allows adding multiple line items", async () => {
    const store = createMockStore();

    render(
      <Provider store={store}>
        <AddPurchaseOrderModal open={true} onClose={mockOnClose} />
      </Provider>
    );

    const addItemButton = screen.getByRole("button", { name: /Add Item/i });

    fireEvent.click(addItemButton);
    await waitFor(() => expect(screen.getByText("Item 1")).toBeInTheDocument());

    fireEvent.click(addItemButton);
    await waitFor(() => expect(screen.getByText("Item 2")).toBeInTheDocument());

    fireEvent.click(addItemButton);
    await waitFor(() => expect(screen.getByText("Item 3")).toBeInTheDocument());
  });
});
