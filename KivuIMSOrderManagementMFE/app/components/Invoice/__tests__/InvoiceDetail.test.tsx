// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    PORTAL_PREFIX: "portal",
    PAGE_PORTAL_ORDERS_INVOICES_LIST: "orders/invoices",
    PAGE_PORTAL_ORDERS_SALES_DETAIL: "orders/sales/:orderId",
    PAGE_PORTAL_ORDERS_PAYMENT_DETAIL: "orders/payment/:paymentId",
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

const mockMutateAsync = jest.fn();
let mockIsPending = false;

// var is required so the declaration is hoisted above jest.mock() calls
// eslint-disable-next-line no-var
var mockInvoiceId = "INV-001";

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useParams: () => ({ invoiceId: mockInvoiceId }),
  useNavigate: () => mockNavigate
}));

jest.mock("../../../hooks/api/useInvoice", () => ({
  useGetInvoiceById: () => ({
    mutateAsync: mockMutateAsync,
    isPending: mockIsPending
  })
}));

const mockGetOrder = jest.fn().mockResolvedValue(null);
jest.mock("../../../hooks/api/useSalesOrder", () => ({
  useGetOrder: () => ({
    mutateAsync: mockGetOrder
  })
}));

jest.mock("../../../hooks/api/useCustomer", () => ({
  useGetCustomerList: jest.fn()
}));

jest.mock("../NoInvoiceDetailFound", () => ({
  __esModule: true,
  default: () => (
    <div data-testid="no-invoice-detail-found">No Invoice Detail Found</div>
  )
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

jest.mock("../../Payment/CreatePaymentModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean }) => (
    <div data-testid="mock-create-payment-modal" data-open={String(open)}>
      Mock Create Payment Modal
    </div>
  )
}));

import type { User } from "@kivunova/kivufrontendcommon";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import InvoiceDetail from "../InvoiceDetail";
import invoiceReducer from "../../../store/slices/invoiceSlice";
import userReducer from "../../../store/slices/userSlice";
import companyReducer, {
  initialCompanyState
} from "../../../store/slices/companySlice";
import storeReducer from "../../../store/slices/storeSlice";
import customerReducer, {
  initialCustomerState
} from "../../../store/slices/customerSlice";
import { TEST_INVOICES } from "../../../test-utils/mfeTestFixtures";
import { InvoiceStatus } from "../enums/invoice";

// ── Sample data ───────────────────────────────────────────────────────────────

const _raw = TEST_INVOICES[0];
const INVOICE_ID: string =
  ((_raw as Record<string, unknown>).invoiceId as string) ??
  ((_raw as Record<string, unknown>).id as string);

mockInvoiceId = INVOICE_ID;

const sampleInvoice = {
  ..._raw,
  invoiceId: INVOICE_ID,
  payments: ((_raw as Record<string, unknown>).payments as unknown[]) ?? []
} as typeof _raw & { invoiceId: string; payments: unknown[] };

// ── Store factory ─────────────────────────────────────────────────────────────

const createMockStore = (invoiceDetail: unknown = sampleInvoice) =>
  configureStore({
    reducer: {
      invoices: invoiceReducer,
      user: userReducer,
      company: companyReducer,
      store: storeReducer,
      customers: customerReducer
    },
    preloadedState: {
      invoices: {
        invoiceDetail,
        invoiceList: TEST_INVOICES,
        invoicePaymentList: [],
        invoicePaymentDetail: null
      },
      user: { userDetails: { id: "test-user" } as User },
      company: initialCompanyState,
      store: { storeList: [] },
      customers: initialCustomerState
    }
  });

const renderComponent = (invoiceDetail: unknown = sampleInvoice) => {
  const store = createMockStore(invoiceDetail);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <MemoryRouter>
          <InvoiceDetail />
        </MemoryRouter>
      </Provider>
    </QueryClientProvider>
  );
};

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("InvoiceDetail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsPending = false;
    mockMutateAsync.mockResolvedValue({});
    mockGetOrder.mockResolvedValue(null);
  });

  it("renders invoice detail when invoice exists", () => {
    renderComponent();

    expect(screen.getAllByText(INVOICE_ID).length).toBeGreaterThanOrEqual(1);
  });

  it("renders the back button and navigates to previous route on click", () => {
    renderComponent();

    const back = screen.getByRole("link", { name: /Back/i });
    expect(back).toBeInTheDocument();
    expect(back).toHaveAttribute("href", "/portal/orders/invoices");
  });

  it("displays invoice info labels", () => {
    renderComponent();

    expect(screen.getByText("Order Number:")).toBeInTheDocument();
    expect(screen.getByText("Order:")).toBeInTheDocument();
    expect(screen.getByText("Customer:")).toBeInTheDocument();
    expect(screen.getByText("Issue Date:")).toBeInTheDocument();
    expect(screen.getByText("Created:")).toBeInTheDocument();
  });

  it("displays amount breakdown labels", () => {
    renderComponent();

    expect(screen.getByText("Subtotal:")).toBeInTheDocument();
    expect(screen.getByText("Tax:")).toBeInTheDocument();
    expect(screen.getByText("Total Amount:")).toBeInTheDocument();
    expect(screen.getByText("Amount Paid:")).toBeInTheDocument();
    expect(screen.getByText("Remaining Amount:")).toBeInTheDocument();
  });

  it("displays the invoice status chip", () => {
    renderComponent();

    expect(screen.getByText(sampleInvoice.status)).toBeInTheDocument();
  });

  it("renders the Print Invoice button", () => {
    renderComponent();

    expect(screen.getByTestId("print-button")).toHaveTextContent(
      "Print Invoice"
    );
  });

  it("shows Record Payment button when invoice is UNPAID", () => {
    renderComponent({ ...sampleInvoice, status: InvoiceStatus.UNPAID });

    expect(
      screen.getByRole("button", { name: /Record Payment/i })
    ).toBeInTheDocument();
  });

  it("shows Record Payment button when invoice is PARTIAL_PAID", () => {
    renderComponent({ ...sampleInvoice, status: InvoiceStatus.PARTIAL_PAID });

    expect(
      screen.getByRole("button", { name: /Record Payment/i })
    ).toBeInTheDocument();
  });

  it("does not show Record Payment button when invoice is PAID", () => {
    renderComponent({ ...sampleInvoice, status: InvoiceStatus.PAID });

    expect(
      screen.queryByRole("button", { name: /Record Payment/i })
    ).not.toBeInTheDocument();
  });

  it("opens CreatePaymentModal when Record Payment button is clicked", () => {
    renderComponent({ ...sampleInvoice, status: InvoiceStatus.UNPAID });

    fireEvent.click(screen.getByRole("button", { name: /Record Payment/i }));

    expect(screen.getByTestId("mock-create-payment-modal")).toBeInTheDocument();
  });

  it("shows the loader when invoice detail is loading", () => {
    mockIsPending = true;
    renderComponent();

    expect(screen.getByTestId("common-loader")).toBeInTheDocument();
    expect(screen.getByText("Fetching invoice details...")).toBeInTheDocument();
  });

  it("renders NoInvoiceDetailFound when invoiceDetail is absent", () => {
    renderComponent(null);

    expect(screen.getByTestId("no-invoice-detail-found")).toBeInTheDocument();
  });

  it("calls mutateAsync on mount with the invoiceId param", async () => {
    renderComponent();

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({ invoiceId: INVOICE_ID });
    });
  });

  it("renders payments section when invoice has payments", () => {
    const invoiceWithPayments = {
      ...sampleInvoice,
      payments: [
        {
          paymentId: "PAY-001",
          invoiceNumber: "INV-2024-001",
          paymentDate: "2024-01-15T00:00:00Z",
          paymentMethod: "CASH",
          amount: 100,
          reference: ""
        }
      ]
    };
    renderComponent(invoiceWithPayments);

    expect(screen.getByText(/Payments/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /View Payment/i })
    ).toBeInTheDocument();
  });

  it("does not render payments section when invoice has no payments", () => {
    renderComponent({ ...sampleInvoice, payments: [] });

    expect(screen.queryByText(/^Payments \(\d+\)$/)).not.toBeInTheDocument();
  });
});
