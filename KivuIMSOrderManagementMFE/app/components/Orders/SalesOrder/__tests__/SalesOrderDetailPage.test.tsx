/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";

jest.mock("@kivunova/kivufrontendcommon", () => {
  return {
    PAGE_PORTAL_ORDERS_SALES_LIST: "orders/sales",
    PAGE_PORTAL_ORDERS_INVOICE_DETAIL: "orders/invoice/:invoiceId",
    PAGE_PORTAL_FINANCE_RECEIPT_DETAIL: "finance/receipts/:receiptId",
    PORTAL_PREFIX: "portal",
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
    localizedPath: jest.fn((path: string) => path),
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    }),
    AlertBannerContext: React.createContext({
      alert: undefined,
      setAlert: jest.fn(),
      resetAlert: jest.fn()
    }),
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
  };
});

const mockOrderId = "order-detail-1";

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useParams: () => ({ orderId: mockOrderId }),
  useNavigate: () => jest.fn()
}));

// ---------------------------------------------------------------------------
// API hook mocks
// ---------------------------------------------------------------------------
let mockGetOrderMutateAsync = jest.fn();
let mockCompleteOrderMutateAsync = jest.fn();
let mockCancelOrderMutateAsync = jest.fn();
let mockUpdateSalesOrderStatusMutateAsync = jest.fn();

jest.mock("../../../../hooks/api/useSalesOrder", () => ({
  useGetOrder: () => ({
    mutateAsync: mockGetOrderMutateAsync,
    isPending: false
  }),
  useCompleteOrder: () => ({
    mutateAsync: mockCompleteOrderMutateAsync,
    isPending: false
  }),
  useCancelOrder: () => ({
    mutateAsync: mockCancelOrderMutateAsync,
    isPending: false
  }),
  useUpdateSalesOrderStatus: () => ({
    mutateAsync: mockUpdateSalesOrderStatusMutateAsync,
    isPending: false
  }),
  // EditSalesOrderModal uses this — must be present
  useUpdateOrderCustomer: () => ({
    mutateAsync: jest.fn().mockResolvedValue({}),
    isPending: false
  })
}));

let mockGetInvoiceMutateAsync = jest.fn();

jest.mock("../../../../hooks/api/useInvoice", () => ({
  useGetInvoiceByOrder: () => ({
    mutateAsync: mockGetInvoiceMutateAsync,
    isPending: false
  })
}));

let mockListReceiptsMutateAsync = jest.fn();

jest.mock("../../../../hooks/api/useReceipt", () => ({
  useListReceiptsByOrder: () => ({
    mutateAsync: mockListReceiptsMutateAsync,
    isPending: false
  })
}));

// EditSalesOrderModal fetches customers
jest.mock("../../../../hooks/api/useCustomer", () => ({
  useGetCustomerList: () => ({
    data: [],
    isLoading: false
  })
}));

// useReportErrorToSentry is used directly in SalesOrderDetail
jest.mock("../../../../hooks/useReportErrorToSentry", () => ({
  useReportErrorToSentry: () => jest.fn()
}));

// ---------------------------------------------------------------------------
// Component mocks
// ---------------------------------------------------------------------------
jest.mock("../../common/OrderBarcodeScanner", () => ({
  __esModule: true,
  default: () => <div data-testid="mock-barcode-scanner" />
}));

jest.mock("../../../common/BrandButton/BrandButton", () => ({
  __esModule: true,
  default: ({ children, onClick, disabled }: any) => (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}));

jest.mock("../../../common/PrintButton/PrintButton", () => ({
  __esModule: true,
  default: ({ label }: { label: string }) => <button>{label}</button>
}));

jest.mock("../../../common/PrintableContent/PrintableContent", () => {
  const MockPrintableContent = React.forwardRef(
    ({ children }: any, ref: any) => (
      <div data-testid="mock-printable-content" ref={ref}>
        {children}
      </div>
    )
  );
  MockPrintableContent.displayName = "MockPrintableContent";
  return { __esModule: true, default: MockPrintableContent };
});

jest.mock("../../../common/CommonLoader/CommonLoader", () => ({
  __esModule: true,
  default: ({ loadingMessage }: { loadingMessage: string }) => (
    <div data-testid="mock-common-loader">{loadingMessage}</div>
  )
}));

jest.mock("../NoSalesOrderDetailFound", () => ({
  __esModule: true,
  default: () => <div data-testid="mock-no-order-found">No order found</div>
}));

jest.mock("../DeleteSalesOrderModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean }) => (
    <div data-testid="mock-delete-modal" data-open={String(open)} />
  )
}));

jest.mock("../AddOrderItemModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean }) => (
    <div data-testid="mock-add-order-item-modal" data-open={String(open)} />
  )
}));

jest.mock("../EditOrderLineModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean }) => (
    <div data-testid="mock-edit-order-line-modal" data-open={String(open)} />
  )
}));

jest.mock("../RemoveOrderLineModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean }) => (
    <div data-testid="mock-remove-order-line-modal" data-open={String(open)} />
  )
}));

jest.mock("../../../Invoice/CreateInvoiceModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean }) => (
    <div data-testid="mock-create-invoice-modal" data-open={String(open)} />
  )
}));

jest.mock("../../../Payment/CreatePaymentModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean }) => (
    <div data-testid="mock-create-payment-modal" data-open={String(open)} />
  )
}));

// ---------------------------------------------------------------------------
// Imports (after all mocks)
// ---------------------------------------------------------------------------
import { render, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";
import SalesOrderDetail from "../SalesOrderDetail";
import salesOrderReducer from "../../../../store/slices/salesOrderSlice";
import invoiceReducer from "../../../../store/slices/invoiceSlice";
import receiptReducer from "../../../../store/slices/receiptSlice";

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------
const mockOrderDetail = {
  orderId: mockOrderId,
  orderNumber: "SO-DETAIL-001",
  customerId: "CUST-42",
  storeId: "STORE-1",
  status: "DRAFT",
  subtotalAmount: 80,
  taxAmount: 20,
  totalAmount: 100,
  createdAt: "2024-03-01T10:00:00.000Z",
  updatedAt: "2024-03-02T10:00:00.000Z",
  items: [
    {
      itemId: "ITEM-1",
      quantity: 2,
      unitPrice: 40,
      lineTotal: 80,
      detail: { productName: "Widget A", unit: "pcs" }
    }
  ]
};

// ---------------------------------------------------------------------------
// Store factory — includes `user` slice for EditSalesOrderModal's useSelector
// ---------------------------------------------------------------------------
const userReducer = (
  state = {
    userDetails: { companyId: "C1", role: "STORE_MANAGER", storeId: "S1" }
  }
) => state;

const createMockStore = () =>
  configureStore({
    reducer: {
      salesOrders: salesOrderReducer,
      invoices: invoiceReducer,
      receipts: receiptReducer,
      user: userReducer
    },
    preloadedState: {
      salesOrders: {
        salesOrderList: [mockOrderDetail],
        salesOrderDetail: mockOrderDetail
      },
      invoices: { invoiceList: [], invoiceDetail: undefined },
      receipts: { receiptList: [], receiptDetail: undefined }
    } as any
  });

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("SalesOrderDetail", () => {
  const renderComponent = () => {
    const store = createMockStore();
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false }
      }
    });
    return render(
      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          <MemoryRouter>
            <SalesOrderDetail />
          </MemoryRouter>
        </Provider>
      </QueryClientProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetOrderMutateAsync = jest.fn().mockResolvedValue(mockOrderDetail);
    mockCompleteOrderMutateAsync = jest.fn().mockResolvedValue({});
    mockCancelOrderMutateAsync = jest.fn().mockResolvedValue({});
    mockUpdateSalesOrderStatusMutateAsync = jest.fn().mockResolvedValue({});
    mockGetInvoiceMutateAsync = jest.fn().mockResolvedValue({});
    mockListReceiptsMutateAsync = jest.fn().mockResolvedValue([]);
  });

  it("calls getOrder with the orderId on mount", async () => {
    renderComponent();
    await waitFor(() => {
      expect(mockGetOrderMutateAsync).toHaveBeenCalledWith({
        orderId: mockOrderId
      });
    });
  });

  it("calls getInvoiceByOrder with the orderId on mount", async () => {
    renderComponent();
    await waitFor(() => {
      expect(mockGetInvoiceMutateAsync).toHaveBeenCalledWith({
        orderId: mockOrderId
      });
    });
  });

  it("calls listReceiptsByOrder with the orderId on mount", async () => {
    renderComponent();
    await waitFor(() => {
      expect(mockListReceiptsMutateAsync).toHaveBeenCalledWith({
        orderId: mockOrderId
      });
    });
  });
});
