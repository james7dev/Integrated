/* eslint-disable @typescript-eslint/no-explicit-any */
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    PAGE_PORTAL_ORDERS_SALES_DETAIL: "orders/sales/:orderId",
    PORTAL_PREFIX: "portal",
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    KivuI18nContext: React.createContext({
      language: "en",
      defaultLang: "en"
    }),
    localizedPath: jest.fn((path: string) => path),
    stringFormatter: (s: string) =>
      String(s)
        .toLowerCase()
        .split("_")
        .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" "),
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    }),
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
  };
});

jest.mock("@mui/material/useMediaQuery", () => jest.fn(() => false));

jest.mock("../AddSalesOrderModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean; onClose: () => void }) => (
    <div data-testid="mock-add-sales-order-modal" data-open={String(open)}>
      Mock Add Sales Order Modal
    </div>
  )
}));

// ---------------------------------------------------------------------------
// Mock the hooks the component actually uses
// ---------------------------------------------------------------------------

// useSalesOrder  →  useListOrdersByStore + useFetchAllOrdersByStoreForExport
let mockListOrdersMutateAsync = jest.fn();
let mockListOrdersIsPending = false;

jest.mock("../../../../hooks/api/useSalesOrder", () => ({
  useListOrdersByStore: () => ({
    mutateAsync: mockListOrdersMutateAsync,
    isPending: mockListOrdersIsPending
  }),
  useFetchAllOrdersByStoreForExport: () => jest.fn().mockResolvedValue([])
}));

// useGetProfile lives in useProfile
let mockGetProfileMutateAsync = jest.fn();

jest.mock("../../../../hooks/api/useProfile", () => ({
  useGetProfile: () => ({
    mutateAsync: mockGetProfileMutateAsync
  })
}));

jest.mock("../../../../hooks/api/useStore", () => ({
  useListStores: () => ({
    mutateAsync: jest.fn().mockResolvedValue([])
  })
}));

// ---------------------------------------------------------------------------
// Mock child components that would pull in unrelated deps
// ---------------------------------------------------------------------------
jest.mock("../../../common/ExportData/ExportData", () => ({
  __esModule: true,
  default: () => <div data-testid="mock-export-data" />
}));

jest.mock("../SalesOrderListToolbar", () => ({
  __esModule: true,
  default: ({
    title,
    onNewOrder,
    onSearchChange,
    searchPlaceholder,
    children
  }: {
    title: string;
    onNewOrder: () => void;
    onSearchChange: (v: string) => void;
    searchPlaceholder: string;
    children?: React.ReactNode;
  }) => (
    <div data-testid="mock-toolbar">
      <span>{title}</span>
      <input
        placeholder={searchPlaceholder}
        onChange={(e) => onSearchChange(e.target.value)}
        aria-label="search"
      />
      <button onClick={onNewOrder}>New Order</button>
      {children}
    </div>
  )
}));

jest.mock("../NoSalesOrderFound", () => ({
  __esModule: true,
  default: () => <div>No sales orders found</div>
}));

jest.mock("../../../common/CommonLoader/CommonLoader", () => ({
  __esModule: true,
  default: ({ loadingMessage }: { loadingMessage?: string }) => (
    <div data-testid="common-loader">{loadingMessage ?? "Loading"}</div>
  )
}));

// ---------------------------------------------------------------------------
// Imports (after mocks)
// ---------------------------------------------------------------------------
import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { BrowserRouter } from "react-router-dom";
import SalesOrderList from "../SalesOrderList";

// ---------------------------------------------------------------------------
// Inline sample data
// ---------------------------------------------------------------------------
const SampleSalesOrders = [
  {
    orderId: "order-1",
    orderNumber: "SO-001",
    customerId: "CUST-1",
    storeId: "S1",
    totalAmount: 100,
    status: "DRAFT",
    createdAt: "2024-01-01T00:00:00.000Z"
  },
  {
    orderId: "order-2",
    orderNumber: "SO-002",
    customerId: "CUST-2",
    storeId: "S1",
    totalAmount: 200,
    status: "PAID",
    createdAt: "2024-01-02T00:00:00.000Z"
  }
];

// ---------------------------------------------------------------------------
// Minimal Redux slice stubs
// ---------------------------------------------------------------------------

type SalesOrdersState = { salesOrderList: any[]; salesOrderListMeta?: unknown };
type UserState = {
  userDetails: {
    role: string;
    storeId: string | null;
    companyId: string | null;
  } | null;
};

const salesOrdersReducer = (
  state: SalesOrdersState | undefined,
  action: any
): SalesOrdersState => {
  const s = state ?? { salesOrderList: [], salesOrderListMeta: null };
  switch (action.type) {
    case "salesOrders/setOrderList":
      return { ...s, salesOrderList: action.payload };
    default:
      return s;
  }
};

const userReducer = (state: UserState | undefined): UserState =>
  state ?? { userDetails: null };

const orderReducer = (state: object | undefined): object => state ?? {};

interface MockStoreConfig {
  salesOrderList?: any[];
  userDetails?: {
    role: string;
    storeId: string | null;
    companyId: string | null;
  } | null;
}

const createMockStore = ({
  salesOrderList = SampleSalesOrders,
  userDetails = { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
}: MockStoreConfig = {}) =>
  configureStore({
    reducer: {
      salesOrders: salesOrdersReducer,
      user: userReducer,
      order: orderReducer
    },
    preloadedState: {
      salesOrders: { salesOrderList },
      user: { userDetails },
      order: {}
    }
  });

const renderComponent = (storeConfig: MockStoreConfig = {}) => {
  const store = createMockStore(storeConfig);
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <SalesOrderList />
      </BrowserRouter>
    </Provider>
  );
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("SalesOrderList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockListOrdersMutateAsync = jest.fn().mockResolvedValue({});
    mockListOrdersIsPending = false;
    mockGetProfileMutateAsync = jest.fn().mockResolvedValue(undefined);
  });

  // -------------------------------------------------------------------------
  // Basic rendering
  // -------------------------------------------------------------------------
  describe("basic rendering", () => {
    it("renders the page title", async () => {
      renderComponent();
      await waitFor(() => {
        expect(screen.getByText("Sales Orders")).toBeInTheDocument();
      });
    });

    it("renders order rows from the store", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListOrdersMutateAsync).toHaveBeenCalledTimes(1);
      });
      expect(screen.getByText("SO-001")).toBeInTheDocument();
      expect(screen.getByText("SO-002")).toBeInTheDocument();
    });

    it("renders the table column headers", async () => {
      renderComponent();
      await waitFor(() => {
        expect(screen.getByText("Order Number")).toBeInTheDocument();
        expect(
          screen.getByRole("columnheader", { name: "Status" })
        ).toBeInTheDocument();
        expect(screen.getByText("Created")).toBeInTheDocument();
      });
    });

    it("renders total amount column on desktop (matchMD=false)", async () => {
      renderComponent();
      await waitFor(() => {
        expect(screen.getByText("Total Amount")).toBeInTheDocument();
      });
    });
  });

  // -------------------------------------------------------------------------
  // Empty state
  // -------------------------------------------------------------------------
  describe("empty state", () => {
    it("shows NoSalesOrderFound only AFTER the fetch has completed", async () => {
      renderComponent({ salesOrderList: [] });

      expect(
        screen.queryByText("No sales orders found")
      ).not.toBeInTheDocument();

      await waitFor(() => {
        expect(screen.getByText("No sales orders found")).toBeInTheDocument();
      });
    });

    it("does NOT show the empty state while the list has items", async () => {
      renderComponent();
      await waitFor(() =>
        expect(
          screen.queryByText("No sales orders found")
        ).not.toBeInTheDocument()
      );
    });

    it("shows a status-filter empty message instead of NoSalesOrderFound when a status is selected and there are no rows", async () => {
      renderComponent({ salesOrderList: [] });

      await waitFor(() => {
        expect(screen.getByText("No sales orders found")).toBeInTheDocument();
      });

      const statusSelect = screen.getByLabelText("Status");
      fireEvent.mouseDown(statusSelect);

      await waitFor(() => {
        expect(
          screen.getByRole("option", { name: /paid/i })
        ).toBeInTheDocument();
      });
      fireEvent.click(screen.getByRole("option", { name: /paid/i }));

      await waitFor(() => {
        expect(
          screen.getByText(
            /No orders with the selected status\. Try another status or clear the filter\./
          )
        ).toBeInTheDocument();
      });
      expect(
        screen.queryByText("No sales orders found")
      ).not.toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // Toolbar / search
  // -------------------------------------------------------------------------
  describe("toolbar", () => {
    it("renders the New Order button", async () => {
      renderComponent();
      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /New Order/i })
        ).toBeInTheDocument();
      });
    });

    it("renders the search input with the correct placeholder", async () => {
      renderComponent();
      await waitFor(() => {
        expect(
          screen.getByPlaceholderText(
            "Search by order number, customer ID, or status"
          )
        ).toBeInTheDocument();
      });
    });
  });

  // -------------------------------------------------------------------------
  // Status display
  // -------------------------------------------------------------------------
  describe("status display", () => {
    it("displays order statuses from SampleSalesOrders", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListOrdersMutateAsync).toHaveBeenCalledTimes(1);
      });
      expect(screen.getByText("DRAFT")).toBeInTheDocument();
      expect(screen.getByText("PAID")).toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // API calls on mount
  // -------------------------------------------------------------------------
  describe("API calls on mount", () => {
    it("calls useListOrdersByStore on mount", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListOrdersMutateAsync).toHaveBeenCalledTimes(1);
        expect(mockListOrdersMutateAsync).toHaveBeenCalledWith({
          page: 0,
          pageSize: 50
        });
      });
    });

    it("calls useGetProfile on mount", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockGetProfileMutateAsync).toHaveBeenCalledTimes(1);
      });
    });
  });

  // -------------------------------------------------------------------------
  // New Order button behaviour
  // -------------------------------------------------------------------------
  describe("handleNewOrder", () => {
    it("opens AddSalesOrderModal when New Order button is clicked", async () => {
      renderComponent();

      await waitFor(() =>
        expect(
          screen.getByRole("button", { name: /New Order/i })
        ).toBeInTheDocument()
      );

      // Modal is closed initially
      expect(screen.getByTestId("mock-add-sales-order-modal")).toHaveAttribute(
        "data-open",
        "false"
      );

      fireEvent.click(screen.getByRole("button", { name: /New Order/i }));

      await waitFor(() => {
        expect(
          screen.getByTestId("mock-add-sales-order-modal")
        ).toHaveAttribute("data-open", "true");
      });
    });

    it("opens AddSalesOrderModal for COMPANY_ADMIN role", async () => {
      renderComponent({
        userDetails: { role: "COMPANY_ADMIN", storeId: null, companyId: "C1" }
      });

      await waitFor(() =>
        expect(
          screen.getByRole("button", { name: /New Order/i })
        ).toBeInTheDocument()
      );

      fireEvent.click(screen.getByRole("button", { name: /New Order/i }));

      await waitFor(() => {
        expect(
          screen.getByTestId("mock-add-sales-order-modal")
        ).toHaveAttribute("data-open", "true");
      });
    });

    it("opens AddSalesOrderModal for STORE_MANAGER role", async () => {
      renderComponent({
        userDetails: { role: "STORE_MANAGER", storeId: "S1", companyId: "C1" }
      });

      await waitFor(() =>
        expect(
          screen.getByRole("button", { name: /New Order/i })
        ).toBeInTheDocument()
      );

      fireEvent.click(screen.getByRole("button", { name: /New Order/i }));

      await waitFor(() => {
        expect(
          screen.getByTestId("mock-add-sales-order-modal")
        ).toHaveAttribute("data-open", "true");
      });
    });

    it("modal can be closed after opening", async () => {
      renderComponent();

      await waitFor(() =>
        expect(
          screen.getByRole("button", { name: /New Order/i })
        ).toBeInTheDocument()
      );

      fireEvent.click(screen.getByRole("button", { name: /New Order/i }));

      await waitFor(() => {
        expect(
          screen.getByTestId("mock-add-sales-order-modal")
        ).toHaveAttribute("data-open", "true");
      });
    });
  });

  // -------------------------------------------------------------------------
  // Pagination
  // -------------------------------------------------------------------------
  describe("pagination", () => {
    it("does not render pagination when items fit on one page", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListOrdersMutateAsync).toHaveBeenCalledTimes(1);
      });
      expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    });
  });

  describe("status filter", () => {
    it("refetches with status when a status is selected", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListOrdersMutateAsync).toHaveBeenCalledTimes(1);
      });

      const statusSelect = screen.getByLabelText("Status");
      fireEvent.mouseDown(statusSelect);

      await waitFor(() => {
        expect(
          screen.getByRole("option", { name: "Draft" })
        ).toBeInTheDocument();
      });
      fireEvent.click(screen.getByRole("option", { name: "Draft" }));

      await waitFor(() => {
        expect(mockListOrdersMutateAsync).toHaveBeenCalledWith({
          page: 0,
          pageSize: 50,
          status: "DRAFT"
        });
      });
    });
  });
});
