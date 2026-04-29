// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    PAGE_PORTAL_ORDERS_PURCHASE_LIST: "orders/purchase",
    PAGE_PORTAL_ORDERS_INVOICE_DETAIL: "orders/invoice/:invoiceId",
    PAGE_PORTAL_FINANCE_RECEIPT_DETAIL: "finance/receipt/:receiptId",
    PORTAL_PREFIX: "portal",
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    KivuI18nContext: React.createContext({
      language: "en",
      defaultLang: "en"
    }),
    localizedPath: jest.fn((path: string) => `/${path}`),
    useKivunovaTranslation: () => ({
      t: (key: string, fallback: string) => fallback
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

jest.mock("../EditPurchaseOrderModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean; onClose: () => void }) => (
    <div data-testid="mock-edit-purchase-order-modal" data-open={open}>
      Mock Edit Purchase Order Modal
    </div>
  )
}));

jest.mock("../DeletePurchaseOrderModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean; onClose: () => void }) => (
    <div data-testid="mock-delete-purchase-order-modal" data-open={open}>
      Mock Delete Purchase Order Modal
    </div>
  )
}));

// Mock AddSalesOrderModal to prevent it pulling in useSalesOrder hooks
// that access state.user which is not part of this test's store
jest.mock("../../SalesOrder/AddSalesOrderModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean; onClose: () => void }) => (
    <div data-testid="mock-add-sales-order-modal" data-open={open}>
      Mock Add Sales Order Modal
    </div>
  )
}));

import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PurchaseOrderDetail from "../PurchaseOrderDetail";
import purchaseOrderReducer from "../../../../store/slices/purchaseOrderSlice";
import invoiceReducer from "../../../../store/slices/invoiceSlice";
import receiptReducer from "../../../../store/slices/receiptSlice";
import productReducer from "../../../../store/slices/productSlice";
import { TEST_PURCHASE_ORDERS } from "../../../../test-utils/mfeTestFixtures";

// Mock useParams
const mockOrderId = "PO-001";
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useParams: () => ({ orderId: mockOrderId })
}));

// Mock hooks
jest.mock("../../../../hooks/api/usePurchaseOrder", () => ({
  useGetPurchaseOrderDetail: () => ({
    mutateAsync: jest.fn().mockResolvedValue({})
  })
}));

const createMockStore = () => {
  const purchaseOrder =
    TEST_PURCHASE_ORDERS.find((po) => po.id === mockOrderId) ||
    TEST_PURCHASE_ORDERS[0];

  return configureStore({
    reducer: {
      purchaseOrders: purchaseOrderReducer,
      invoices: invoiceReducer,
      receipts: receiptReducer,
      products: productReducer
    },
    preloadedState: {
      purchaseOrders: {
        purchaseOrderList: TEST_PURCHASE_ORDERS,
        purchaseOrderDetail: purchaseOrder
      },
      invoices: {
        invoiceList: [],
        invoiceDetail: null,
        invoicePaymentList: [],
        invoicePaymentDetail: null
      },
      receipts: {
        receiptList: [],
        receiptDetail: null
      },
      products: {
        productList: [],
        productDetail: undefined
      }
    }
  });
};

describe("PurchaseOrderDetail", () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          retry: false
        }
      }
    });
  });

  const renderComponent = () => {
    const store = createMockStore();
    return render(
      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          <MemoryRouter>
            <PurchaseOrderDetail />
          </MemoryRouter>
        </Provider>
      </QueryClientProvider>
    );
  };

  it("renders purchase order detail when order exists", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getAllByText("PO-001")[0]).toBeInTheDocument();
    });
  });

  it("displays purchase order information", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getAllByText(/Supplier/i)[0]).toBeInTheDocument();
      expect(screen.getByText(/Expected Delivery/i)).toBeInTheDocument();
    });
  });

  it("displays line items", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Line Items")).toBeInTheDocument();
      expect(screen.getByText("BoomHigh Vape Cartridge")).toBeInTheDocument();
    });
  });

  it("displays amount breakdown", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText(/Subtotal/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Total:/i)[0]).toBeInTheDocument();
    });
  });
});
