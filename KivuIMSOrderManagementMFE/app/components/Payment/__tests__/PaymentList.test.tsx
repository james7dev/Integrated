// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    PAGE_PORTAL_ORDERS_PAYMENT_DETAIL: "orders/payment/:paymentId",
    PAGE_PORTAL_ORDERS_INVOICE_DETAIL: "orders/invoice/:invoiceId",
    PAGE_PORTAL_FINANCE_RECEIPT_DETAIL: "finance/receipts/:receiptId",
    PORTAL_PREFIX: "portal",
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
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

jest.mock("../../../hooks/api/usePayment", () => ({
  useGetPaymentList: () => ({
    mutateAsync: jest.fn().mockResolvedValue({}),
    isPending: false
  }),
  useGetPaymentDetail: () => ({
    mutateAsync: jest.fn().mockResolvedValue({}),
    isPending: false
  })
}));

jest.mock("../../../hooks/api/useReceipt", () => ({
  useGetReceiptByPayment: () => ({
    mutateAsync: jest.fn().mockResolvedValue(null)
  })
}));

jest.mock("../NoPaymentFound", () => ({
  __esModule: true,
  default: () => <div data-testid="no-payment-found">No Payment Found</div>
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
        placeholder={searchPlaceholder}
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </div>
  )
}));

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom")
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PaymentList from "../PaymentList";
import paymentReducer from "../../../store/slices/paymentSlice";
import receiptReducer from "../../../store/slices/receiptSlice";
import { TEST_PAYMENTS } from "../../../test-utils/mfeTestFixtures";

const createMockStore = (paymentList = TEST_PAYMENTS) =>
  configureStore({
    reducer: { payments: paymentReducer, receipts: receiptReducer },
    preloadedState: {
      payments: {
        paymentList,
        paymentDetail: undefined
      },
      receipts: {
        receiptList: [],
        receiptDetail: null
      }
    }
  });

const renderComponent = (paymentList = TEST_PAYMENTS) => {
  const store = createMockStore(paymentList);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <MemoryRouter>
          <PaymentList />
        </MemoryRouter>
      </Provider>
    </QueryClientProvider>
  );
};

describe("PaymentList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the toolbar with the Payments title", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Payments")).toBeInTheDocument();
    });
  });

  it("renders the search input with the correct placeholder", async () => {
    renderComponent();

    await waitFor(() => {
      expect(
        screen.getByPlaceholderText(
          /Search by amount, payment method, payment date, or transaction reference/i
        )
      ).toBeInTheDocument();
    });
  });

  it("renders the table column headers", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Amount")).toBeInTheDocument();
      expect(screen.getByText("Payment Method")).toBeInTheDocument();
      expect(screen.getByText("Payment Date")).toBeInTheDocument();
      expect(screen.getByText("Transaction Reference")).toBeInTheDocument();
      expect(screen.getByText("Created")).toBeInTheDocument();
      expect(screen.getByText("Actions")).toBeInTheDocument();
    });
  });

  it("renders payment rows from the store", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Payments")).toBeInTheDocument();
    });

    // Default sort is createdAt desc — verify visible columns show data from fixtures.
    expect(screen.getAllByText("RWF 100").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("Cash").length).toBeGreaterThanOrEqual(1);
  });

  it("renders NoPaymentFound when payment list is empty", async () => {
    renderComponent([]);

    await waitFor(() => {
      expect(screen.getByTestId("no-payment-found")).toBeInTheDocument();
    });
  });

  it("does not render the table when payment list is empty", async () => {
    renderComponent([]);

    await waitFor(() => {
      expect(screen.getByTestId("no-payment-found")).toBeInTheDocument();
    });
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("filters payments when search input changes", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Payments")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(
      /Search by amount, payment method/i
    );
    fireEvent.change(searchInput, {
      target: { value: "TXN-001234" }
    });

    await waitFor(() => {
      expect(screen.getByText("RWF 100")).toBeInTheDocument();
    });
  });

  it("hides rows that do not match the search query", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Payments")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(
      /Search by amount, payment method/i
    );
    fireEvent.change(searchInput, {
      target: { value: "TXN-001234" }
    });

    await waitFor(() => {
      expect(screen.getByText("RWF 100")).toBeInTheDocument();
      expect(screen.queryByText("RWF 101")).not.toBeInTheDocument();
    });
  });

  it("opens payment detail in a modal when view button is clicked", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Payments")).toBeInTheDocument();
    });

    const viewButtons = screen.getAllByRole("button", {
      name: /View Payment/i
    });
    fireEvent.click(viewButtons[0]);

    await waitFor(() => {
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });
  });

  it("renders a view button for each payment row", async () => {
    renderComponent();

    await waitFor(() => {
      expect(screen.getByText("Payments")).toBeInTheDocument();
    });

    // itemsPerPage is 10, so at most 10 rows are rendered at a time regardless
    // of how many entries are in TEST_PAYMENTS.
    const expectedCount = Math.min(TEST_PAYMENTS.length, 10);
    const viewButtons = screen.getAllByRole("button", {
      name: /View Payment/i
    });
    expect(viewButtons.length).toBe(expectedCount);
  });
});
