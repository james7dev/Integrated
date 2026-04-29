/* eslint-disable @typescript-eslint/no-explicit-any */
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback
  }),
  UserRole: {
    COMPANY_ADMIN: "COMPANY_ADMIN",
    STORE_MANAGER: "STORE_MANAGER"
  },
  sendSentryLog: jest.fn(),
  captureSentryException: jest.fn(),
  SENTRY_LOG_LEVEL: {
    INFO: "info",
    ERROR: "error",
    WARNING: "warning"
  }
}));

jest.mock("@mui/material/useMediaQuery", () => jest.fn(() => false));

import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import AddSalesOrderModal from "../AddSalesOrderModal";

// ---------------------------------------------------------------------------
// Minimal slice stubs
// ---------------------------------------------------------------------------
const userInitialState = {
  userDetails: null as null | {
    role: string;
    storeId: string | null;
    companyId: string | null;
  }
};
const userReducer = (state = userInitialState, action: any) => {
  switch (action.type) {
    case "user/setUserDetails":
      return { ...state, userDetails: action.payload };
    default:
      return state;
  }
};

const storeInitialState = { storeList: [] as { id: string; name: string }[] };
const storeReducer = (state = storeInitialState, action: any) => {
  switch (action.type) {
    case "store/setStoreList":
      return { ...state, storeList: action.payload };
    default:
      return state;
  }
};

// ---------------------------------------------------------------------------
// Hook mocks
// ---------------------------------------------------------------------------
let mockCreateOrderMutateAsync = jest.fn();
let mockCreateOrderIsPending = false;
let mockListStoresMutateAsync = jest.fn();
let mockGetProfileMutateAsync = jest.fn();
let mockGetProfileIsPending = false;
let mockFetchingCustomers = false;
const mockCustomerList = [
  {
    id: "CUST-001",
    name: "Alice Smith",
    phone: "555-1234",
    email: "alice@example.com"
  },
  { id: "CUST-002", name: "Bob Jones", phone: "", email: "bob@example.com" }
];

jest.mock("../../../../hooks/api/useSalesOrder", () => ({
  useCreateOrder: () => ({
    mutateAsync: mockCreateOrderMutateAsync,
    isPending: mockCreateOrderIsPending
  })
}));

jest.mock("../../../../hooks/api/useStore", () => ({
  useListStores: () => ({ mutateAsync: mockListStoresMutateAsync })
}));

jest.mock("../../../../hooks/api/useProfile", () => ({
  useGetProfile: () => ({
    mutateAsync: mockGetProfileMutateAsync,
    isPending: mockGetProfileIsPending
  })
}));

jest.mock("../../../../hooks/api/useCustomer", () => ({
  useGetCustomerList: () => ({
    data: mockCustomerList,
    isLoading: mockFetchingCustomers
  }),
  useCreateCustomer: () => ({
    mutateAsync: jest.fn(),
    isPending: false
  })
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
interface StoreConfig {
  userDetails?: {
    role: string;
    storeId: string | null;
    companyId: string | null;
  } | null;
  storeList?: { id: string; name: string }[];
}

const createMockStore = ({
  userDetails = null,
  storeList = []
}: StoreConfig = {}) =>
  configureStore({
    reducer: { user: userReducer, store: storeReducer },
    preloadedState: { user: { userDetails }, store: { storeList } }
  });

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
});

const renderWithProviders = (
  ui: React.ReactElement,
  store: ReturnType<typeof createMockStore>
) =>
  render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
    </Provider>
  );

async function selectAliceCustomer() {
  fireEvent.mouseDown(screen.getByLabelText(/^Customer/i));
  await waitFor(() => screen.getByRole("option", { name: "Alice Smith" }));
  fireEvent.click(screen.getByRole("option", { name: "Alice Smith" }));
}

const defaultProps = {
  open: true,
  onClose: jest.fn(),
  onOrderCreated: jest.fn()
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("AddSalesOrderModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCreateOrderMutateAsync = jest
      .fn()
      .mockResolvedValue({ orderId: "ORDER-123" });
    mockCreateOrderIsPending = false;
    mockListStoresMutateAsync = jest.fn().mockResolvedValue([]);
    mockGetProfileMutateAsync = jest.fn().mockResolvedValue(undefined);
    mockGetProfileIsPending = false;
    mockFetchingCustomers = false;
  });

  // -------------------------------------------------------------------------
  // Visibility
  // -------------------------------------------------------------------------
  describe("visibility", () => {
    it("renders when open is true", () => {
      const store = createMockStore();
      renderWithProviders(
        <AddSalesOrderModal {...defaultProps} open={true} />,
        store
      );
      expect(screen.getByText("Create Sales Order")).toBeInTheDocument();
    });

    it("does not render when open is false", () => {
      const store = createMockStore();
      renderWithProviders(
        <AddSalesOrderModal {...defaultProps} open={false} />,
        store
      );
      expect(screen.queryByText("Create Sales Order")).not.toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // Static content
  // -------------------------------------------------------------------------
  describe("static content", () => {
    it("renders title, description, customer dropdown, and action buttons", () => {
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      expect(screen.getByText("Create Sales Order")).toBeInTheDocument();
      expect(
        screen.getByText(
          /Choose a customer for this order\. Use search to find them by name, phone, or email\./i
        )
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/^Customer/i)).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Create Order/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Cancel/i })
      ).toBeInTheDocument();
    });

    it("shows a loading indicator while customers are being fetched", () => {
      mockFetchingCustomers = true;
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);
      expect(screen.getByText("Loading customers...")).toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // Close / cancel behaviour
  // -------------------------------------------------------------------------
  describe("close behaviour", () => {
    it("calls onClose when the X icon button is clicked", () => {
      const onClose = jest.fn();
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(
        <AddSalesOrderModal {...defaultProps} onClose={onClose} />,
        store
      );

      const closeBtn = screen
        .getByTestId("CloseIcon")
        .closest("button") as HTMLElement;
      fireEvent.click(closeBtn);

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when Cancel button is clicked", () => {
      const onClose = jest.fn();
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(
        <AddSalesOrderModal {...defaultProps} onClose={onClose} />,
        store
      );

      fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));

      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("resets customer dropdown when modal is closed and reopened", async () => {
      const onClose = jest.fn();
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      const { rerender } = renderWithProviders(
        <AddSalesOrderModal {...defaultProps} onClose={onClose} open={true} />,
        store
      );

      // Select a customer
      fireEvent.mouseDown(screen.getByLabelText(/^Customer/i));
      await waitFor(() => screen.getByRole("option", { name: "Alice Smith" }));
      fireEvent.click(screen.getByRole("option", { name: "Alice Smith" }));

      // Close then reopen
      rerender(
        <Provider store={store}>
          <QueryClientProvider client={queryClient}>
            <AddSalesOrderModal
              {...defaultProps}
              onClose={onClose}
              open={false}
            />
          </QueryClientProvider>
        </Provider>
      );
      rerender(
        <Provider store={store}>
          <QueryClientProvider client={queryClient}>
            <AddSalesOrderModal
              {...defaultProps}
              onClose={onClose}
              open={true}
            />
          </QueryClientProvider>
        </Provider>
      );

      await waitFor(() => {
        const hiddenInput = document.querySelector(
          'input[name="customerId"]'
        ) as HTMLInputElement;
        expect(hiddenInput?.value).toBe("");
      });
    });
  });

  // -------------------------------------------------------------------------
  // Store picker — COMPANY_ADMIN / needsStorePicker = true
  // -------------------------------------------------------------------------
  describe("store picker (COMPANY_ADMIN)", () => {
    const waitForStoresLoaded = () =>
      waitFor(() =>
        expect(screen.queryByText("Loading stores...")).not.toBeInTheDocument()
      );

    it("shows the store picker label for COMPANY_ADMIN", async () => {
      const store = createMockStore({
        userDetails: { role: "COMPANY_ADMIN", storeId: null, companyId: "C1" },
        storeList: [
          { id: "S1", name: "Store Alpha" },
          { id: "S2", name: "Store Beta" }
        ]
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      expect(
        screen.getByText(/^Store/, { selector: "label" })
      ).toBeInTheDocument();
    });

    it("prompts to select a store before showing the customer picker", async () => {
      const store = createMockStore({
        userDetails: { role: "COMPANY_ADMIN", storeId: null, companyId: "C1" },
        storeList: [{ id: "S1", name: "Store Alpha" }]
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      await waitForStoresLoaded();

      expect(
        screen.getByText(/Select a store to load customers for this order/i)
      ).toBeInTheDocument();
      expect(
        screen.queryByTestId("add-sales-order-customer-autocomplete")
      ).not.toBeInTheDocument();
    });

    it("shows the Select combobox once stores have loaded", async () => {
      const store = createMockStore({
        userDetails: { role: "COMPANY_ADMIN", storeId: null, companyId: "C1" },
        storeList: [{ id: "S1", name: "Store Alpha" }]
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      await waitForStoresLoaded();

      // There is now also a customer combobox; target the store one by label
      expect(screen.getByLabelText(/^Store \*/i)).toBeInTheDocument();
    });

    it("does not show the store picker for STORE_MANAGER", () => {
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      expect(
        screen.queryByText(/^Store/, { selector: "label" })
      ).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/^Store \*/i)).not.toBeInTheDocument();
    });

    it("shows validation error when store is not selected and Create Order is clicked", async () => {
      const store = createMockStore({
        userDetails: { role: "COMPANY_ADMIN", storeId: null, companyId: "C1" },
        storeList: [{ id: "S1", name: "Store Alpha" }]
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      await waitForStoresLoaded();
      fireEvent.click(screen.getByRole("button", { name: /Create Order/i }));

      await waitFor(() => {
        expect(screen.getByText("Please select a store")).toBeInTheDocument();
      });
    });

    it("populates store dropdown with options from Redux", async () => {
      const storeList = [
        { id: "S1", name: "Store Alpha" },
        { id: "S2", name: "Store Beta" }
      ];
      const store = createMockStore({
        userDetails: { role: "COMPANY_ADMIN", storeId: null, companyId: "C1" },
        storeList
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      await waitForStoresLoaded();

      fireEvent.mouseDown(screen.getByLabelText(/^Store \*/i));

      await waitFor(() => {
        expect(
          screen.getByRole("option", { name: "Store Alpha" })
        ).toBeInTheDocument();
        expect(
          screen.getByRole("option", { name: "Store Beta" })
        ).toBeInTheDocument();
      });
    });

    it("shows 'No stores available' when storeList is empty", async () => {
      const store = createMockStore({
        userDetails: { role: "COMPANY_ADMIN", storeId: null, companyId: "C1" },
        storeList: []
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      await waitForStoresLoaded();

      fireEvent.mouseDown(screen.getByLabelText(/^Store \*/i));

      await waitFor(() => {
        expect(screen.getByText("No stores available")).toBeInTheDocument();
      });
    });

    it("fetches stores via useListStores when modal opens for COMPANY_ADMIN", async () => {
      const store = createMockStore({
        userDetails: { role: "COMPANY_ADMIN", storeId: null, companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      await waitFor(() => {
        expect(mockListStoresMutateAsync).toHaveBeenCalledWith({
          companyId: "C1"
        });
      });
    });

    it("does NOT fetch stores for STORE_MANAGER (needsStorePicker = false)", () => {
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      expect(mockListStoresMutateAsync).not.toHaveBeenCalled();
    });

    it("does not show store picker for STORE_MANAGER without storeId (company-admin only)", async () => {
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: null, companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      await waitFor(() => {
        expect(screen.getByText("Create Sales Order")).toBeInTheDocument();
      });

      expect(
        screen.queryByTestId("add-sales-order-store-select")
      ).not.toBeInTheDocument();
      expect(mockListStoresMutateAsync).not.toHaveBeenCalled();

      expect(
        screen.getByText(/no store assigned\. You cannot create a sales order/i)
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Create Order/i })
      ).toBeDisabled();
    });
  });

  // -------------------------------------------------------------------------
  // Profile loading
  // -------------------------------------------------------------------------
  describe("profile loading", () => {
    it("calls useGetProfile when userDetails is null on open", async () => {
      const store = createMockStore({ userDetails: null });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      await waitFor(() => {
        expect(mockGetProfileMutateAsync).toHaveBeenCalledTimes(1);
      });
    });

    it("does NOT call useGetProfile when userDetails is already present", () => {
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      expect(mockGetProfileMutateAsync).not.toHaveBeenCalled();
    });

    it("shows 'Loading profile…' spinner while profile is being fetched", () => {
      mockGetProfileIsPending = true;
      const store = createMockStore({ userDetails: null });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      expect(screen.getByText("Loading profile...")).toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // Order submission — STORE_MANAGER (no store picker)
  // -------------------------------------------------------------------------
  describe("order submission (STORE_MANAGER)", () => {
    it("submits with the user's storeId when STORE_MANAGER", async () => {
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      await selectAliceCustomer();
      fireEvent.click(screen.getByRole("button", { name: /Create Order/i }));

      await waitFor(() => {
        expect(mockCreateOrderMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({ storeId: "S1", customerId: "CUST-001" })
        );
      });
    });

    it("includes customerId in payload when a customer is selected from dropdown", async () => {
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      fireEvent.mouseDown(screen.getByLabelText(/^Customer/i));
      await waitFor(() => screen.getByRole("option", { name: "Bob Jones" }));
      fireEvent.click(screen.getByRole("option", { name: "Bob Jones" }));

      fireEvent.click(screen.getByRole("button", { name: /Create Order/i }));

      await waitFor(() => {
        expect(mockCreateOrderMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({ customerId: "CUST-002" })
        );
      });
    });

    it("does not submit when no customer is selected", async () => {
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      fireEvent.click(screen.getByRole("button", { name: /Create Order/i }));

      await waitFor(() => {
        expect(
          screen.getByText(/Please select a customer/i)
        ).toBeInTheDocument();
      });
      expect(mockCreateOrderMutateAsync).not.toHaveBeenCalled();
    });

    it("calls onOrderCreated with the new orderId after successful submission", async () => {
      const onOrderCreated = jest.fn();
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(
        <AddSalesOrderModal
          {...defaultProps}
          onOrderCreated={onOrderCreated}
        />,
        store
      );

      await selectAliceCustomer();
      fireEvent.click(screen.getByRole("button", { name: /Create Order/i }));

      await waitFor(() => {
        expect(onOrderCreated).toHaveBeenCalledWith("ORDER-123");
      });
    });

    it("calls onClose after successful submission", async () => {
      const onClose = jest.fn();
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(
        <AddSalesOrderModal {...defaultProps} onClose={onClose} />,
        store
      );

      await selectAliceCustomer();
      fireEvent.click(screen.getByRole("button", { name: /Create Order/i }));

      await waitFor(() => {
        expect(onClose).toHaveBeenCalledTimes(1);
      });
    });

    it("shows error message when createOrder throws", async () => {
      mockCreateOrderMutateAsync = jest
        .fn()
        .mockRejectedValue(new Error("Network error"));
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      await selectAliceCustomer();
      fireEvent.click(screen.getByRole("button", { name: /Create Order/i }));

      await waitFor(() => {
        expect(
          screen.getByText("Failed to create order. Please try again.")
        ).toBeInTheDocument();
      });
    });
  });

  // -------------------------------------------------------------------------
  // Order submission — COMPANY_ADMIN (store picker required)
  // -------------------------------------------------------------------------
  describe("order submission (COMPANY_ADMIN)", () => {
    it("submits with the selected storeId after COMPANY_ADMIN picks a store", async () => {
      const store = createMockStore({
        userDetails: { role: "COMPANY_ADMIN", storeId: null, companyId: "C1" },
        storeList: [
          { id: "S1", name: "Store Alpha" },
          { id: "S2", name: "Store Beta" }
        ]
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      await waitFor(() =>
        expect(screen.queryByText("Loading stores...")).not.toBeInTheDocument()
      );

      fireEvent.mouseDown(screen.getByLabelText(/^Store \*/i));
      await waitFor(() => screen.getByRole("option", { name: "Store Beta" }));
      fireEvent.click(screen.getByRole("option", { name: "Store Beta" }));

      await selectAliceCustomer();
      fireEvent.click(screen.getByRole("button", { name: /Create Order/i }));

      await waitFor(() => {
        expect(mockCreateOrderMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({
            storeId: "S2",
            customerId: "CUST-001"
          })
        );
      });
    });
  });

  // -------------------------------------------------------------------------
  // Submit button disabled states
  // -------------------------------------------------------------------------
  describe("submit button disabled states", () => {
    it("is disabled while createOrder is pending", () => {
      mockCreateOrderIsPending = true;
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      expect(
        screen.getByRole("button", { name: /Create Order/i })
      ).toBeDisabled();
    });

    it("is disabled while profile is loading (isPending = true, no userDetails)", () => {
      mockGetProfileIsPending = true;
      const store = createMockStore({ userDetails: null });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      expect(
        screen.getByRole("button", { name: /Create Order/i })
      ).toBeDisabled();
    });

    it("is not disabled for STORE_MANAGER with userDetails loaded", () => {
      const store = createMockStore({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });
      renderWithProviders(<AddSalesOrderModal {...defaultProps} />, store);

      expect(
        screen.getByRole("button", { name: /Create Order/i })
      ).not.toBeDisabled();
    });
  });
});
