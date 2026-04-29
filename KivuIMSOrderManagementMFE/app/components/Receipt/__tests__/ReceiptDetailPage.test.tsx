// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#000000",
  BRAND_HOVER: "#111111",
  KivuI18nContext: jest
    .requireActual<typeof import("react")>("react")
    .createContext({
      language: "en",
      defaultLang: "en"
    }),
  PAGE_PORTAL_FINANCE_RECEIPTS_LIST: "finance/receipts",
  PAGE_PORTAL_ORDERS_INVOICE_DETAIL: "orders/invoice/:invoiceId",
  PAGE_PORTAL_ORDERS_PAYMENT_DETAIL: "orders/payment/:paymentId",
  PAGE_PORTAL_ORDERS_SALES_DETAIL: "orders/sales/:orderId",
  PORTAL_PREFIX: "portal",
  localizedPath: jest.fn((path: string) =>
    path.startsWith("/") ? path : `/${path}`
  ),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback
  }),
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
}));

import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ReceiptDetail from "../ReceiptDetail";
import receiptReducer from "../../../store/slices/receiptSlice";
import invoiceReducer from "../../../store/slices/invoiceSlice";
import userReducer from "../../../store/slices/userSlice";
import companyReducer, {
  initialCompanyState
} from "../../../store/slices/companySlice";
import storeReducer from "../../../store/slices/storeSlice";
import { TEST_RECEIPTS } from "../../../test-utils/mfeTestFixtures";
import { ReceiptStatus } from "../types/receipt";
import type { User } from "@kivunova/kivufrontendcommon";
import { localizedPath } from "@kivunova/kivufrontendcommon";

// ── Mock hooks ────────────────────────────────────────────────────────────────

let mockReceiptDetailPending = false;
const mockGetReceiptById = jest.fn();
const mockGetInvoiceById = jest.fn();

jest.mock("../../../hooks/api/useReceipt", () => ({
  useGetReceiptById: () => ({
    mutateAsync: mockGetReceiptById,
    isPending: mockReceiptDetailPending
  })
}));

jest.mock("../../../hooks/api/useInvoice", () => ({
  useGetInvoiceById: () => ({
    mutateAsync: mockGetInvoiceById,
    isPending: false
  })
}));

const mockGetOrder = jest.fn().mockResolvedValue(null);
jest.mock("../../../hooks/api/useSalesOrder", () => ({
  useGetOrder: () => ({
    mutateAsync: mockGetOrder
  })
}));

jest.mock("../../../hooks/api/useProfile", () => ({
  useGetProfile: () => ({
    mutateAsync: jest.fn().mockResolvedValue({})
  })
}));

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

// ── Mock child components ─────────────────────────────────────────────────────

jest.mock(
  "../NoReceiptDetailFound",
  () =>
    function MockNoReceiptDetailFound() {
      return <div data-testid="no-receipt-detail-found">No receipt found</div>;
    }
);

jest.mock(
  "../../common/CommonLoader/CommonLoader",
  () =>
    function MockCommonLoader({ loadingMessage }: { loadingMessage: string }) {
      return <div data-testid="common-loader">{loadingMessage}</div>;
    }
);

jest.mock(
  "../../common/PrintButton/PrintButton",
  () =>
    function MockPrintButton({ label }: { label: string }) {
      return <button data-testid="print-button">{label}</button>;
    }
);

jest.mock("../../common/PrintableContent/PrintableContent", () =>
  // eslint-disable-next-line react/display-name
  React.forwardRef(function MockPrintableContent(
    { children }: { children: React.ReactNode },
    ref: React.Ref<HTMLDivElement>
  ) {
    return (
      <div data-testid="printable-content" ref={ref}>
        {children}
      </div>
    );
  })
);

// ── Helpers ───────────────────────────────────────────────────────────────────

const _rawSample = TEST_RECEIPTS[0];

const RECEIPT_ID: string = _rawSample.receiptId;

const sampleReceipt = {
  ..._rawSample,
  receiptId: RECEIPT_ID,
  orderId: "ORD-001",
  orderNumber: "ORDER-001",
  invoiceNumber: "INV-001",
  paymentDate: "2024-01-16T10:30:00Z",
  reference: null,
  status: ReceiptStatus.ACTIVE
};

const sampleInvoiceDetail = {
  invoiceId: sampleReceipt.invoiceId,
  subtotalAmount: 90,
  taxAmount: 10,
  totalAmount: 105,
  paidAmount: 105,
  remainingAmount: 0
};

const createMockStore = (
  receiptOverrides: Record<string, unknown> = {},
  invoiceOverrides: Record<string, unknown> = {}
) =>
  configureStore({
    reducer: {
      receipts: receiptReducer,
      invoices: invoiceReducer,
      user: userReducer,
      company: companyReducer,
      store: storeReducer
    },
    preloadedState: {
      receipts: {
        receiptList: [sampleReceipt, ...TEST_RECEIPTS.slice(1)],
        receiptDetail: sampleReceipt,
        ...receiptOverrides
      },
      invoices: {
        invoiceList: [],
        invoiceDetail: null,
        invoicePaymentList: [],
        invoicePaymentDetail: null,
        ...invoiceOverrides
      },
      user: { userDetails: { id: "test-user" } as User },
      company: initialCompanyState,
      store: { storeList: [] }
    }
  });

const renderComponent = (
  receiptId: string = RECEIPT_ID,
  receiptOverrides: Record<string, unknown> = {},
  invoiceOverrides: Record<string, unknown> = {}
) => {
  const store = createMockStore(receiptOverrides, invoiceOverrides);
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <MemoryRouter initialEntries={[`/portal/finance/receipt/${receiptId}`]}>
          <Routes>
            <Route
              path="/portal/finance/receipt/:receiptId"
              element={<ReceiptDetail />}
            />
          </Routes>
        </MemoryRouter>
      </Provider>
    </QueryClientProvider>
  );
};

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("ReceiptDetail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // jest resetMocks clears jest.fn() implementations; restore localizedPath for hrefs.
    (localizedPath as jest.Mock).mockImplementation((path: string) =>
      path.startsWith("/") ? path : `/${path}`
    );
    mockReceiptDetailPending = false;
    mockGetReceiptById.mockResolvedValue({});
    mockGetInvoiceById.mockResolvedValue({});
    mockGetOrder.mockResolvedValue(null);
  });

  it("renders the receipt detail for a known receipt", async () => {
    renderComponent();

    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: /View Invoice/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("heading", { level: 4, name: /Receipt Detail/i })
      ).toBeInTheDocument();
    });
  });

  it("shows the loading state while fetching", () => {
    mockReceiptDetailPending = true;
    renderComponent();

    expect(screen.getByTestId("common-loader")).toBeInTheDocument();
    expect(screen.getByText("Fetching receipt details...")).toBeInTheDocument();
  });

  it("shows NoReceiptDetailFound when receipt is not found", async () => {
    renderComponent("unknown-id", { receiptDetail: null, receiptList: [] });

    await waitFor(() => {
      expect(screen.getByTestId("no-receipt-detail-found")).toBeInTheDocument();
    });
  });

  it("renders translated labels for receipt details", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText(/Invoice Number/i)).toBeInTheDocument();
      expect(screen.getByText("Invoice:")).toBeInTheDocument();
      expect(screen.getByText("Payment:")).toBeInTheDocument();
      expect(screen.getByText("Amount:")).toBeInTheDocument();
      expect(
        screen.getAllByText("Payment Method:").length
      ).toBeGreaterThanOrEqual(1);
      expect(screen.getByText("Payment Date:")).toBeInTheDocument();
      expect(screen.getByText("Created:")).toBeInTheDocument();
    });
  });

  it("renders translated back button", async () => {
    renderComponent();

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Back to Receipts/i })
      ).toBeInTheDocument();
    });
  });

  it("renders translated print button label", async () => {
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
      expect(
        screen.getByRole("button", { name: /Back to Receipts/i })
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole("button", { name: /Back to Receipts/i }));
    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });

  it("uses localizedPath for invoice / payment / order detail links", async () => {
    renderComponent();

    await waitFor(() => {
      expect(
        screen.getByRole("link", { name: /View Invoice/i })
      ).toBeInTheDocument();
    });

    expect(localizedPath).toHaveBeenCalledWith(
      expect.stringContaining(sampleReceipt.invoiceId),
      expect.anything(),
      expect.anything()
    );
    expect(localizedPath).toHaveBeenCalledWith(
      expect.stringContaining(sampleReceipt.paymentId),
      expect.anything(),
      expect.anything()
    );
    expect(localizedPath).toHaveBeenCalledWith(
      expect.stringContaining(sampleReceipt.orderId),
      expect.anything(),
      expect.anything()
    );
  });

  it("invoice link points at invoice detail path", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByTestId("receipt-invoice-link")).toBeInTheDocument();
    });

    expect(screen.getByTestId("receipt-invoice-link")).toHaveAttribute(
      "href",
      expect.stringContaining(sampleReceipt.invoiceId)
    );
  });

  it("calls mutateAsync on mount with the receiptId param", async () => {
    renderComponent();

    await waitFor(() => {
      expect(mockGetReceiptById).toHaveBeenCalledWith({
        receiptId: RECEIPT_ID
      });
    });
  });

  it("fetches invoice detail when receipt has an invoiceId", async () => {
    renderComponent();

    await waitFor(() => {
      expect(mockGetInvoiceById).toHaveBeenCalledWith({
        invoiceId: sampleReceipt.invoiceId
      });
    });
  });

  it("renders invoice summary section when invoiceDetail is present", async () => {
    renderComponent(RECEIPT_ID, {}, { invoiceDetail: sampleInvoiceDetail });

    await waitFor(() => {
      expect(screen.getByText("Invoice Summary")).toBeInTheDocument();
      expect(screen.getByText("Subtotal:")).toBeInTheDocument();
      expect(screen.getByText("Total Amount:")).toBeInTheDocument();
    });
  });

  it("renders summary section with translated labels when invoiceDetail is present", async () => {
    renderComponent(RECEIPT_ID, {}, { invoiceDetail: sampleInvoiceDetail });

    await waitFor(() => {
      expect(screen.getByText("Invoice Summary")).toBeInTheDocument();
      expect(screen.getByText("Subtotal:")).toBeInTheDocument();
      expect(screen.getByText("Total Amount:")).toBeInTheDocument();
    });
  });

  it("renders tax row when tax is greater than zero", async () => {
    renderComponent(RECEIPT_ID, {}, { invoiceDetail: sampleInvoiceDetail });

    await waitFor(() => {
      expect(screen.getByText("Tax:")).toBeInTheDocument();
    });
  });

  it("does not render invoice summary when invoiceDetail is absent", async () => {
    renderComponent(RECEIPT_ID, {}, { invoiceDetail: null });

    await waitFor(() => {
      expect(screen.queryByText("Invoice Summary")).not.toBeInTheDocument();
    });
  });
});
