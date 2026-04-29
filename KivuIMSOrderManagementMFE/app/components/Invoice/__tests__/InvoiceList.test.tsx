/* eslint-disable @typescript-eslint/no-explicit-any */
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    PAGE_PORTAL_ORDERS_INVOICE_DETAIL: "orders/invoice/:invoiceId",
    PORTAL_PREFIX: "portal",
    BRAND_COLOR: "#1976d2",
    KivuI18nContext: React.createContext({
      language: "en",
      defaultLang: "en"
    }),
    localizedPath: jest.fn().mockImplementation((path: string) => path),
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    }),
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
  };
});

jest.mock("@mui/material/useMediaQuery", () => jest.fn(() => false));

// ---------------------------------------------------------------------------
// Hook mock — matches what the component actually imports
// ---------------------------------------------------------------------------
let mockListInvoicesMutateAsync = jest.fn();
let mockListInvoicesIsPending = false;

jest.mock("../../../hooks/api/useInvoice", () => ({
  useListInvoicesByStore: () => ({
    mutateAsync: mockListInvoicesMutateAsync,
    isPending: mockListInvoicesIsPending
  })
}));

// ---------------------------------------------------------------------------
// Child component mocks
// ---------------------------------------------------------------------------
jest.mock("../NoInvoiceFound", () => ({
  __esModule: true,
  default: () => <div data-testid="no-invoice-found">No Invoice Found</div>
}));

jest.mock("../InvoiceDetailModal", () => ({
  __esModule: true,
  default: () => null
}));

jest.mock("../../common/ListPageToolbar", () => ({
  __esModule: true,
  default: ({
    title,
    searchValue,
    onSearchChange,
    searchPlaceholder
  }: {
    title: string;
    searchValue: string;
    onSearchChange: (v: string) => void;
    searchPlaceholder: string;
  }) => (
    <div data-testid="list-page-toolbar">
      <span>{title}</span>
      <input
        aria-label="search"
        placeholder={searchPlaceholder}
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  )
}));

// ---------------------------------------------------------------------------
// Imports (after mocks)
// ---------------------------------------------------------------------------
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import InvoiceList from "../InvoiceList";

// ---------------------------------------------------------------------------
// Inline fixtures
// ---------------------------------------------------------------------------
const sampleInvoices = [
  {
    invoiceId: "inv-1",
    invoiceNumber: "INV-2024-001",
    orderNumber: "SO-001",
    customerId: "CUST-1",
    totalAmount: 500,
    paidAmount: 500,
    remainingAmount: 0,
    status: "PAID",
    issueDate: "2024-03-01",
    createdAt: "2024-03-01T10:00:00.000Z"
  },
  {
    invoiceId: "inv-2",
    invoiceNumber: "INV-2024-002",
    orderNumber: "SO-002",
    customerId: "CUST-2",
    totalAmount: 300,
    paidAmount: 0,
    remainingAmount: 300,
    status: "UNPAID",
    issueDate: "2024-03-02",
    createdAt: "2024-03-02T10:00:00.000Z"
  },
  {
    invoiceId: "inv-3",
    invoiceNumber: "INV-2024-003",
    orderNumber: "SO-003",
    customerId: "CUST-3",
    totalAmount: 200,
    paidAmount: 100,
    remainingAmount: 100,
    status: "PARTIAL_PAID",
    issueDate: "2024-03-03",
    createdAt: "2024-03-03T10:00:00.000Z"
  }
];

// ---------------------------------------------------------------------------
// Minimal Redux store
//
// The component selects from state.invoices.invoiceList, so the reducer key
// and preloaded-state key must be "invoices" (was: "invoice").
// ---------------------------------------------------------------------------
type InvoiceState = { invoiceList: any[]; invoiceDetail: any };

const invoiceReducer = (state: InvoiceState | undefined): InvoiceState => {
  return state ?? { invoiceList: [], invoiceDetail: undefined };
};

const createMockStore = (invoiceList = sampleInvoices) =>
  configureStore({
    reducer: { invoices: invoiceReducer },
    preloadedState: {
      invoices: { invoiceList, invoiceDetail: undefined }
    }
  });

const renderComponent = (invoiceList = sampleInvoices) => {
  const store = createMockStore(invoiceList);
  return render(
    <Provider store={store}>
      <InvoiceList />
    </Provider>
  );
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("InvoiceList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockListInvoicesIsPending = false;
    mockListInvoicesMutateAsync = jest.fn().mockResolvedValue({});
  });

  // -------------------------------------------------------------------------
  // Basic rendering
  // -------------------------------------------------------------------------
  describe("basic rendering", () => {
    it("renders the toolbar with the Invoices title", async () => {
      renderComponent();
      await waitFor(() => {
        expect(screen.getByText("Invoices")).toBeInTheDocument();
      });
    });

    it("renders the search input with the correct placeholder", async () => {
      renderComponent();
      await waitFor(() => {
        expect(
          screen.getByPlaceholderText(
            /Search by amount, issue date, or status/i
          )
        ).toBeInTheDocument();
      });
    });

    it("renders table column headers (total, paid, remaining, issue date, status, actions)", async () => {
      renderComponent();
      await waitFor(() => {
        expect(screen.getByText("Total")).toBeInTheDocument();
        expect(screen.getByText("Paid")).toBeInTheDocument();
        expect(screen.getByText("Remaining")).toBeInTheDocument();
        expect(screen.getByText("Issue Date")).toBeInTheDocument();
        expect(screen.getByText("Status")).toBeInTheDocument();
        expect(screen.getByText("Actions")).toBeInTheDocument();
      });
    });

    it("renders invoice rows from the store (amounts and dates)", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListInvoicesMutateAsync).toHaveBeenCalledTimes(1);
      });
      expect(screen.getAllByText("RWF 500")).toHaveLength(2);
      expect(screen.getAllByText("RWF 300").length).toBeGreaterThanOrEqual(1);
    });

    it("renders a View Invoice action per row", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListInvoicesMutateAsync).toHaveBeenCalledTimes(1);
      });
      expect(
        screen.getAllByRole("button", { name: /View Invoice/i })
      ).toHaveLength(3);
    });

    it("renders status chips for each invoice", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListInvoicesMutateAsync).toHaveBeenCalledTimes(1);
      });
      expect(screen.getByText("PAID")).toBeInTheDocument();
      expect(screen.getByText("UNPAID")).toBeInTheDocument();
      expect(screen.getByText("PARTIAL_PAID")).toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // Empty state
  // -------------------------------------------------------------------------
  describe("empty state", () => {
    it("renders NoInvoiceFound when invoice list is empty", async () => {
      renderComponent([]);
      await waitFor(() => {
        expect(screen.getByTestId("no-invoice-found")).toBeInTheDocument();
      });
    });

    it("does not render the table when invoice list is empty", async () => {
      renderComponent([]);
      await waitFor(() => {
        expect(screen.getByTestId("no-invoice-found")).toBeInTheDocument();
      });
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
    });

    it("does not render NoInvoiceFound when invoices exist", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListInvoicesMutateAsync).toHaveBeenCalledTimes(1);
      });
      expect(screen.queryByTestId("no-invoice-found")).not.toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // API call on mount
  // -------------------------------------------------------------------------
  describe("API calls on mount", () => {
    it("calls useListInvoicesByStore on mount", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListInvoicesMutateAsync).toHaveBeenCalledTimes(1);
      });
    });
  });

  // -------------------------------------------------------------------------
  // Search / filter
  // -------------------------------------------------------------------------
  describe("search filtering", () => {
    it("filters rows by formatted total amount", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListInvoicesMutateAsync).toHaveBeenCalledTimes(1);
      });

      fireEvent.change(
        screen.getByPlaceholderText(/Search by amount, issue date, or status/i),
        { target: { value: "500" } }
      );

      await waitFor(() => {
        expect(screen.getAllByText("RWF 500")).toHaveLength(2);
        expect(screen.queryByText("RWF 300")).not.toBeInTheDocument();
      });
    });

    it("filters rows by status", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListInvoicesMutateAsync).toHaveBeenCalledTimes(1);
      });

      fireEvent.change(
        screen.getByPlaceholderText(/Search by amount, issue date, or status/i),
        { target: { value: "UNPAID" } }
      );

      await waitFor(() => {
        expect(screen.getByText("UNPAID")).toBeInTheDocument();
        expect(screen.getAllByText("RWF 300").length).toBeGreaterThanOrEqual(1);
        expect(screen.queryByText("RWF 500")).not.toBeInTheDocument();
      });
    });

    it("shows all rows when search is cleared", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListInvoicesMutateAsync).toHaveBeenCalledTimes(1);
      });

      const input = screen.getByPlaceholderText(
        /Search by amount, issue date, or status/i
      );
      fireEvent.change(input, { target: { value: "500" } });
      fireEvent.change(input, { target: { value: "" } });

      await waitFor(() => {
        expect(screen.getAllByText("RWF 500")).toHaveLength(2);
        expect(screen.getAllByText("RWF 300").length).toBeGreaterThanOrEqual(1);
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
        expect(mockListInvoicesMutateAsync).toHaveBeenCalledTimes(1);
      });
      expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    });

    it("renders pagination when items exceed one page", async () => {
      const manyInvoices = Array.from({ length: 12 }, (_, i) => ({
        invoiceId: `inv-${i + 1}`,
        invoiceNumber: `INV-2024-${String(i + 1).padStart(3, "0")}`,
        orderNumber: `SO-${String(i + 1).padStart(3, "0")}`,
        customerId: `CUST-${i + 1}`,
        totalAmount: 100,
        paidAmount: 0,
        remainingAmount: 100,
        status: "UNPAID",
        issueDate: "2024-03-01",
        createdAt: "2024-03-01T10:00:00.000Z"
      }));

      renderComponent(manyInvoices);
      await waitFor(() => {
        expect(mockListInvoicesMutateAsync).toHaveBeenCalledTimes(1);
      });

      expect(screen.getByRole("navigation")).toBeInTheDocument();
    });
  });

  // -------------------------------------------------------------------------
  // Sorting
  // -------------------------------------------------------------------------
  describe("sorting", () => {
    it("renders sort labels on all sortable column headers", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListInvoicesMutateAsync).toHaveBeenCalledTimes(1);
      });

      expect(
        screen.getByRole("button", { name: /Total/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Issue Date/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Status/i })
      ).toBeInTheDocument();
    });

    it("toggles sort direction when clicking the same column twice", async () => {
      renderComponent();
      await waitFor(() => {
        expect(mockListInvoicesMutateAsync).toHaveBeenCalledTimes(1);
      });

      const issueDateSort = screen.getByRole("button", {
        name: /Issue Date/i
      });
      fireEvent.click(issueDateSort);
      fireEvent.click(issueDateSort);

      expect(screen.getAllByText("RWF 500").length).toBeGreaterThanOrEqual(2);
    });
  });
});
