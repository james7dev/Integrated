// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  PAGE_PORTAL_FINANCE_RECEIPT_DETAIL: "finance/receipt/:receiptId",
  PAGE_PORTAL_ORDERS_INVOICE_DETAIL: "orders/invoice/:invoiceId",
  PAGE_PORTAL_ORDERS_PAYMENT_DETAIL: "orders/payment/:paymentId",
  PAGE_PORTAL_ORDERS_SALES_DETAIL: "orders/sales/:orderId",
  PORTAL_PREFIX: "portal",
  BRAND_COLOR: "#000000",
  BRAND_HOVER: "#111111",
  KivuI18nContext: jest
    .requireActual<typeof import("react")>("react")
    .createContext({
      language: "en",
      defaultLang: "en"
    }),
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
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ReceiptList from "../ReceiptList";
import receiptReducer from "../../../store/slices/receiptSlice";
import { TEST_RECEIPTS } from "../../../test-utils/mfeTestFixtures";
import { ReceiptStatus } from "../types/receipt";
import { localizedPath } from "@kivunova/kivufrontendcommon";

let mockIsPending = false;
const mockMutateAsync = jest.fn();
const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

jest.mock("../../../hooks/api/useReceipt", () => ({
  useListReceiptsByStore: () => ({
    mutateAsync: mockMutateAsync,
    isPending: mockIsPending
  })
}));

const mockUseMediaQuery = jest.fn(() => false);
jest.mock(
  "@mui/material/useMediaQuery",
  () =>
    (...args: unknown[]) =>
      mockUseMediaQuery(...args)
);

jest.mock("../ReceiptDetailModal", () => ({
  __esModule: true,
  default: () => null
}));

const fullReceipt = {
  receiptId: "RCP-001",
  invoiceId: "INV-001",
  invoiceNumber: "INV-2024-001",
  orderNumber: "ORD-001",
  orderId: "ORD-001",
  paymentId: "PAY-001",
  amount: 285,
  paymentMethod: "CASH",
  paymentDate: "2024-01-15T00:00:00Z",
  status: ReceiptStatus.ACTIVE,
  createdAt: "2024-01-16T00:00:00Z",
  reference: ""
};

const createMockStore = (receiptList = TEST_RECEIPTS) =>
  configureStore({
    reducer: { receipts: receiptReducer },
    preloadedState: {
      receipts: {
        receiptList,
        receiptDetail: undefined
      }
    }
  });

const renderComponent = (receiptList = TEST_RECEIPTS) => {
  const store = createMockStore(receiptList);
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
          <ReceiptList />
        </MemoryRouter>
      </Provider>
    </QueryClientProvider>
  );
};

describe("ReceiptList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (localizedPath as jest.Mock).mockImplementation((path: string) =>
      path.startsWith("/") ? path : `/${path}`
    );
    mockIsPending = false;
    mockUseMediaQuery.mockReturnValue(false);
    mockMutateAsync.mockResolvedValue({});
  });

  it("renders the page title", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Receipts")).toBeInTheDocument();
    });
  });

  it("renders column headers with friendly labels", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Amount")).toBeInTheDocument();
      expect(screen.getByText("Payment Method")).toBeInTheDocument();
      expect(screen.getByText("Payment Date")).toBeInTheDocument();
      expect(screen.getByText("Status")).toBeInTheDocument();
      expect(screen.getByText("Created")).toBeInTheDocument();
      expect(screen.getByText("Actions")).toBeInTheDocument();
    });
  });

  it("renders search placeholder", async () => {
    renderComponent();

    await waitFor(() => {
      expect(
        screen.getByPlaceholderText(
          "Search by invoice number, order number, payment id, or payment method."
        )
      ).toBeInTheDocument();
    });
  });

  it("does not navigate to a new path when view is clicked (modal opens from list)", async () => {
    renderComponent();

    await waitFor(() => {
      expect(
        screen.getAllByRole("button", { name: /view receipt/i }).length
      ).toBeGreaterThan(0);
    });

    fireEvent.click(
      screen.getAllByRole("button", { name: /view receipt/i })[0]
    );

    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it("calls mutateAsync on mount to fetch receipts", async () => {
    renderComponent();

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledTimes(1);
    });
  });

  it("filters receipts when search matches payment id", async () => {
    renderComponent([fullReceipt]);

    await waitFor(() => {
      expect(
        screen.getByPlaceholderText(/Search by invoice number/i)
      ).toBeInTheDocument();
    });

    fireEvent.change(screen.getByPlaceholderText(/Search by invoice number/i), {
      target: { value: "PAY-001" }
    });

    await waitFor(() => {
      expect(screen.getByText("RWF 285")).toBeInTheDocument();
    });
  });

  it("shows NoReceiptFound when receipt list is empty", async () => {
    renderComponent([]);

    await waitFor(() => {
      expect(screen.getByText("No receipts found")).toBeInTheDocument();
    });
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
