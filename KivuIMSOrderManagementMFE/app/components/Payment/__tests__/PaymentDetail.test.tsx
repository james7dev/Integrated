// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    PORTAL_PREFIX: "portal",
    PAGE_PORTAL_ORDERS_PAYMENTS_LIST: "orders/payments",
    PAGE_PORTAL_ORDERS_INVOICE_DETAIL: "orders/invoice/:invoiceId",
    PAGE_PORTAL_FINANCE_RECEIPT_DETAIL: "finance/receipts/:receiptId",
    KivuI18nContext: React.createContext({
      language: "en",
      defaultLang: "en"
    }),
    localizedPath: (path: string) => path,
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    }),
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
  };
});

const mockMutateAsync = jest.fn();
let mockIsPending = false;

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useParams: () => ({ paymentId: mockPaymentId }),
  useNavigate: () => mockNavigate
}));

jest.mock("../../../hooks/api/usePayment", () => ({
  useGetPaymentDetail: () => ({
    mutateAsync: mockMutateAsync,
    isPending: mockIsPending
  })
}));

const mockFetchReceiptByPayment = jest.fn().mockResolvedValue(null);

jest.mock("../../../hooks/api/useReceipt", () => ({
  useGetReceiptByPayment: () => ({
    mutateAsync: mockFetchReceiptByPayment
  })
}));

jest.mock("../NoPaymentDetailFound", () => ({
  __esModule: true,
  default: () => (
    <div data-testid="no-payment-detail-found">No Payment Detail Found</div>
  )
}));

jest.mock("../../common/CommonLoader/CommonLoader", () => ({
  __esModule: true,
  default: ({ loadingMessage }: { loadingMessage: string }) => (
    <div data-testid="common-loader">{loadingMessage}</div>
  )
}));

import React from "react";
import { act, render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PaymentDetail from "../PaymentDetail";
import paymentReducer from "../../../store/slices/paymentSlice";
import receiptReducer from "../../../store/slices/receiptSlice";
import {
  TEST_PAYMENTS,
  TEST_RECEIPTS
} from "../../../test-utils/mfeTestFixtures";
import { Payment } from "../types/payment";
import { Receipt } from "../../Receipt/types/receipt";

const mockPaymentId = "PAY-001";

const samplePayment =
  TEST_PAYMENTS.find(
    (p) => (p as Payment & { id: string }).id === mockPaymentId
  ) || TEST_PAYMENTS[0];

const createMockStore = ({
  paymentDetail = samplePayment as typeof samplePayment | undefined,
  paymentList = TEST_PAYMENTS,
  receiptList = [] as Receipt[]
} = {}) =>
  configureStore({
    reducer: {
      payments: paymentReducer,
      receipts: receiptReducer
    },
    preloadedState: {
      payments: {
        paymentList,
        paymentDetail
      },
      receipts: {
        receiptList,
        receiptDetail: undefined
      }
    }
  });

const renderComponent = async (
  storeOptions: Parameters<typeof createMockStore>[0] = {}
) => {
  const store = createMockStore(storeOptions);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });
  const view = render(
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <MemoryRouter>
          <PaymentDetail />
        </MemoryRouter>
      </Provider>
    </QueryClientProvider>
  );
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  return view;
};

describe("PaymentDetail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsPending = false;
    mockMutateAsync.mockResolvedValue({});
  });

  it("renders payment detail as a full page when routed", async () => {
    await renderComponent();

    expect(
      screen.getByRole("heading", {
        level: 4,
        name: "Payment Detail"
      })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Back/i })).toBeInTheDocument();
  });

  it("displays all payment info labels", async () => {
    await renderComponent({ receiptList: TEST_RECEIPTS });

    expect(screen.getByText(/Invoice:/i)).toBeInTheDocument();
    expect(screen.getByText(/Receipt:/i)).toBeInTheDocument();
    expect(screen.getByText(/Amount/i)).toBeInTheDocument();
    expect(screen.getByText(/Payment Method/i)).toBeInTheDocument();
    expect(screen.getByText(/Payment Date/i)).toBeInTheDocument();
    expect(screen.getByText(/Created/i)).toBeInTheDocument();
  });

  it("displays View Invoice as a clickable link", async () => {
    await renderComponent();

    expect(screen.getByText("View Invoice")).toBeInTheDocument();
  });

  it("links View Invoice to the invoice detail route", async () => {
    await renderComponent();

    const link = screen.getByRole("link", { name: /View Invoice/i });
    expect(link.getAttribute("href")).toContain(samplePayment.invoiceId);
  });

  it("displays transaction reference when available", async () => {
    await renderComponent();

    if (samplePayment.transactionReference) {
      expect(screen.getByText(/Transaction Reference/i)).toBeInTheDocument();
      expect(
        screen.getByText(samplePayment.transactionReference)
      ).toBeInTheDocument();
    }
  });

  it("displays notes when available", async () => {
    await renderComponent();

    if (samplePayment.notes) {
      expect(screen.getByText(/Notes/i)).toBeInTheDocument();
      expect(screen.getByText(samplePayment.notes)).toBeInTheDocument();
    }
  });

  it("does not render Create Receipt", async () => {
    await renderComponent({ receiptList: [] });

    expect(
      screen.queryByRole("button", { name: /Create Receipt/i })
    ).toBeNull();
  });

  it("renders View Receipt link in body when a linked receipt exists", async () => {
    const receiptForPayment = TEST_RECEIPTS.find(
      (r) =>
        r.paymentId === (samplePayment as Payment & { id: string }).id ||
        r.paymentId === samplePayment.paymentNumber
    );

    if (receiptForPayment) {
      await renderComponent({ receiptList: TEST_RECEIPTS });

      expect(
        screen.getByRole("link", { name: /View Receipt/i })
      ).toBeInTheDocument();
    }
  });

  it("back button navigates to previous route on click", async () => {
    await renderComponent();

    const backButton = screen.getByRole("button", { name: /Back/i });
    fireEvent.click(backButton);
    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });

  it("shows the loader when payment detail is loading", async () => {
    mockIsPending = true;

    await renderComponent();

    expect(screen.getByTestId("common-loader")).toBeInTheDocument();
    expect(screen.getByText("Fetching payment details...")).toBeInTheDocument();
  });
});
