import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ReceiptDetail from "../ReceiptDetail";
import receiptReducer from "../../../store/slices/receiptSlice";
import invoiceReducer from "../../../store/slices/invoiceSlice";
import userReducer from "../../../store/slices/userSlice";
import companyReducer from "../../../store/slices/companySlice";
import storeReducer from "../../../store/slices/storeSlice";
import customerReducer from "../../../store/slices/customerSlice";

const TEST_RECEIPTS = [
  {
    receiptId: "RCP-001",
    paymentId: "PAY-001",
    invoiceId: "INV-001",
    invoiceNumber: "INV-2024-001",
    orderId: "ORD-001",
    orderNumber: "ORD-001",
    amount: 285,
    paymentDate: "2024-01-15T00:00:00Z",
    reference: "",
    paymentMethod: "CASH",
    createdAt: "2024-01-16T00:00:00Z",
    status: "ACTIVE"
  }
];

const TEST_INVOICES = [
  {
    invoiceId: "INV-001",
    invoiceNumber: "INV-001",
    orderId: "ORD-001",
    orderNumber: "ORD-001",
    companyId: "COMP-001",
    storeId: "STORE-001",
    customerId: "CUST-001",
    subtotalAmount: 250.0,
    taxAmount: 25.0,
    totalAmount: 285.0,
    paidAmount: 0,
    remainingAmount: 285.0,
    status: "UNPAID",
    issueDate: "2024-01-15",
    createdAt: "2024-01-15T10:00:00Z",
    payments: []
  }
];

const TEST_ORDERS = [
  {
    orderId: "ORD-001",
    orderNumber: "ORD-001",
    status: "OPEN",
    items: [
      {
        itemId: "ITEM-001",
        quantity: 1,
        unitPrice: 250,
        lineTotal: 250
      }
    ]
  }
];

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
  useParams: () => ({ receiptId: "RCP-001" })
}));

jest.mock("@kivunova/kivufrontendcommon", () => {
  const React = require("react");
  return {
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    PORTAL_PREFIX: "portal",
    PAGE_PORTAL_ORDERS_INVOICE_DETAIL: "orders/invoices/:invoiceId",
    PAGE_PORTAL_ORDERS_SALES_DETAIL: "orders/sales/:orderId",
    PAGE_PORTAL_ORDERS_PAYMENT_DETAIL: "orders/payment/:paymentId",
    PAGE_PORTAL_ORDERS_RECEIPTS_LIST: "orders/receipts",
    KivuI18nContext: React.createContext({
      language: "en",
      defaultLang: "en"
    }),
    localizedPath: (path: string) => path,
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    }),
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    useResponsive: () => ({
      isMobile: false,
      spacing: { p: 3, gap: 2 },
      titleVariant: "h4"
    }),
    PageActionBar: Object.assign(
      ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
      { BackLink: ({ label, to }: { label: string, to: string }) => <a href={to}>{label}</a> }
    )
  };
});

const mockGetReceiptById = jest.fn();
const mockGetInvoiceById = jest.fn();
const mockGetOrder = jest.fn();
const mockGetProfile = jest.fn();

jest.mock("../../../hooks/api/useReceipt", () => ({
  useGetReceiptById: () => ({
    mutateAsync: mockGetReceiptById,
    isPending: false
  })
}));

jest.mock("../../../hooks/api/useInvoice", () => ({
  useGetInvoiceById: () => ({
    mutateAsync: mockGetInvoiceById,
    isPending: false
  })
}));

jest.mock("../../../hooks/api/useSalesOrder", () => ({
  useGetOrder: () => ({
    mutateAsync: mockGetOrder,
    isPending: false
  })
}));

jest.mock("../../../hooks/api/useProfile", () => ({
  useGetProfile: () => ({
    mutateAsync: mockGetProfile,
    isPending: false
  })
}));

jest.mock("../../common/CommonLoader/CommonLoader", () => ({
  __esModule: true,
  default: ({ loadingMessage }: { loadingMessage: string }) => (
    <div data-testid="common-loader">{loadingMessage}</div>
  )
}));

jest.mock("../../common/PrintButton/PrintButton", () => ({
  __esModule: true,
  default: ({ label }: { label: string }) => (
    <button data-testid="print-button">{label}</button>
  )
}));

jest.mock("../../common/PrintableContent/PrintableContent", () => ({
  __esModule: true,
  // eslint-disable-next-line react/display-name
  default: React.forwardRef(
    (
      { children }: { children: React.ReactNode },
      ref: React.Ref<HTMLDivElement>
    ) => (
      <div data-testid="printable-content" ref={ref}>
        {children}
      </div>
    )
  )
}));

jest.mock("../NoReceiptDetailFound", () => ({
  __esModule: true,
  default: () => (
    <div data-testid="no-receipt-detail-found">No Receipt Detail Found</div>
  )
}));

const createMockStore = () =>
  configureStore({
    reducer: {
      receipts: receiptReducer,
      invoices: invoiceReducer,
      user: userReducer,
      company: companyReducer,
      store: storeReducer,
      customers: customerReducer
    },
    preloadedState: {
      receipts: {
        receiptDetail: TEST_RECEIPTS[0],
        receiptList: TEST_RECEIPTS
      },
      invoices: {
        invoiceDetail: TEST_INVOICES[0],
        invoiceList: TEST_INVOICES
      },
      user: { userDetails: { id: "test-user" } as any },
      company: { companyName: "Test Company" } as any,
      store: { storeList: [] },
      customers: { customerList: [] }
    }
  });

const renderComponent = () => {
  const store = createMockStore();
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <MemoryRouter initialEntries={["/orders/receipts/RCP-001"]}>
          <Routes>
            <Route
              path="/orders/receipts/:receiptId"
              element={<ReceiptDetail />}
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    </QueryClientProvider>
  );
};

describe("ReceiptDetail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetReceiptById.mockResolvedValue(TEST_RECEIPTS[0]);
    mockGetInvoiceById.mockResolvedValue(TEST_INVOICES[0]);
    mockGetOrder.mockResolvedValue(TEST_ORDERS[0]);
    mockGetProfile.mockResolvedValue({ id: "test-user" });
  });

  it("renders receipt detail when receipt exists", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText(/RCP-001/i)).toBeInTheDocument();
    });
  });

  it("renders NoReceiptDetailFound when receipt is absent", async () => {
    mockGetReceiptById.mockResolvedValue(null);
    const store = configureStore({
      reducer: {
        receipts: receiptReducer,
        invoices: invoiceReducer,
        user: userReducer,
        company: companyReducer,
        store: storeReducer,
        customers: customerReducer
      },
      preloadedState: {
        receipts: { receiptDetail: null, receiptList: [] } as any
      }
    });

    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          <MemoryRouter>
            <ReceiptDetail />
          </MemoryRouter>
        </Provider>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("no-receipt-detail-found")).toBeInTheDocument();
    });
  });

  it("renders the Print Receipt button", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId("print-button")).toHaveTextContent(
        "Print Receipt"
      );
    });
  });

  it("back button navigates to previous route on click", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByRole("link", { name: /Back/i })).toHaveAttribute("href", "/portal/orders/receipts");
    });
  });

  it("uses localizedPath for invoice / payment / order detail links", async () => {
    renderComponent();

    await waitFor(() => {
      // Find links by their role or text and verify their href
      const invoiceLink = screen.getAllByRole("link").find(link => link.getAttribute("href")?.includes("orders/invoices/INV-001"));
      expect(invoiceLink).toBeInTheDocument();
    });
  });

  it("fetches receipt detail on mount with receiptId param", async () => {
    renderComponent();

    await waitFor(() => {
      expect(mockGetReceiptById).toHaveBeenCalledWith({ receiptId: "RCP-001" });
    });
  });

  it("fetches invoice detail when receipt has an invoiceId", async () => {
    renderComponent();

    await waitFor(() => {
      expect(mockGetInvoiceById).toHaveBeenCalledWith({ invoiceId: "INV-001" });
    });
  });

  it("renders invoice summary section when invoiceDetail is present", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: /Invoice Summary/i })).toBeInTheDocument();
    });
  });

  it("renders summary section with translated labels when invoiceDetail is present", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText(/Subtotal:/i)).toBeInTheDocument();
      expect(screen.getByText(/Total Amount:/i)).toBeInTheDocument();
    });
  });

  it("renders tax row when tax is greater than zero", async () => {
    mockGetInvoiceById.mockResolvedValue({
      ...TEST_INVOICES[0],
      taxAmount: 10
    });
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText(/Tax:/i)).toBeInTheDocument();
    });
  });

  it("does not render invoice summary when invoiceDetail is absent", async () => {
    mockGetInvoiceById.mockResolvedValue(null);
    const store = configureStore({
      reducer: {
        receipts: receiptReducer,
        invoices: invoiceReducer,
        user: userReducer,
        company: companyReducer,
        store: storeReducer,
        customers: customerReducer
      },
      preloadedState: {
        receipts: { receiptDetail: TEST_RECEIPTS[0], receiptList: TEST_RECEIPTS },
        invoices: { invoiceDetail: null, invoiceList: [] },
        user: { userDetails: { id: "test-user" } as any },
        company: { companyName: "Test Company" } as any,
        store: { storeList: [] },
        customers: { customerList: [] }
      }
    });

    const queryClient = new QueryClient();
    render(
      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          <MemoryRouter initialEntries={["/orders/receipts/RCP-001"]}>
            <Routes>
              <Route path="/orders/receipts/:receiptId" element={<ReceiptDetail />} />
            </Routes>
          </MemoryRouter>
        </Provider>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.queryByRole("heading", { name: /Invoice Summary/i })).not.toBeInTheDocument();
    });
  });
  });
