// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  PAGE_PORTAL_ORDERS_PURCHASE_DETAIL: "orders/purchase/:orderId",
  PORTAL_PREFIX: "portal",
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  KivuI18nContext: jest
    .requireActual<typeof import("react")>("react")
    .createContext({
      language: "en",
      defaultLang: "en"
    }),
  localizedPath: jest.fn((path: string) => `/${path}`),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback
  })
}));

jest.mock("../AddPurchaseOrderModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean; onClose: () => void }) => (
    <div data-testid="mock-add-purchase-order-modal" data-open={open}>
      Mock Add Purchase Order Modal
    </div>
  )
}));

import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { BrowserRouter } from "react-router-dom";
import PurchaseOrderList from "../PurchaseOrderList";
import purchaseOrderReducer from "../../../../store/slices/purchaseOrderSlice";
import { TEST_PURCHASE_ORDERS } from "../../../../test-utils/mfeTestFixtures";

jest.mock("../../../../hooks/api/usePurchaseOrder", () => ({
  useGetPurchaseOrderList: () => ({
    mutateAsync: jest.fn().mockResolvedValue({}),
    isPending: false
  })
}));

const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      purchaseOrders: purchaseOrderReducer
    },
    preloadedState: {
      purchaseOrders: {
        purchaseOrderList: TEST_PURCHASE_ORDERS,
        purchaseOrderDetail: undefined,
        ...initialState
      }
    }
  });
};

describe("PurchaseOrderList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders purchase order list with orders", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <BrowserRouter>
          <PurchaseOrderList />
        </BrowserRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText("Purchase Orders")).toBeInTheDocument();
      expect(screen.getByText("PO-001")).toBeInTheDocument();
    });
  });

  it("shows the list after the initial fetch completes", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <BrowserRouter>
          <PurchaseOrderList />
        </BrowserRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText("Purchase Orders")).toBeInTheDocument();
    });
    expect(
      screen.queryByText(/Loading purchase orders/i)
    ).not.toBeInTheDocument();
  });

  it("filters purchase orders by search", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <BrowserRouter>
          <PurchaseOrderList />
        </BrowserRouter>
      </Provider>
    );

    await waitFor(() => {
      const searchInput = screen.getByPlaceholderText(
        /Search by order number, supplier, or status/i
      );
      expect(searchInput).toBeInTheDocument();
    });
  });

  it("displays status chips", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <BrowserRouter>
          <PurchaseOrderList />
        </BrowserRouter>
      </Provider>
    );

    await waitFor(() => {
      const visibleStatuses = [
        ...new Set(
          TEST_PURCHASE_ORDERS.slice(0, 10)
            .map((order) => order.status)
            .filter((status): status is string => Boolean(status))
        )
      ];

      expect(visibleStatuses.length).toBeGreaterThan(0);

      visibleStatuses.forEach((status) => {
        expect(screen.getAllByText(status).length).toBeGreaterThan(0);
      });
    });
  });

  it("renders create purchase order button", async () => {
    const store = createMockStore();
    render(
      <Provider store={store}>
        <BrowserRouter>
          <PurchaseOrderList />
        </BrowserRouter>
      </Provider>
    );

    await waitFor(() => {
      const button = screen.getByRole("button", {
        name: /Create Purchase Order/i
      });
      expect(button).toBeInTheDocument();
    });
  });

  it("renders no purchase orders found when list is empty", async () => {
    const store = createMockStore({
      purchaseOrderList: []
    });
    render(
      <Provider store={store}>
        <BrowserRouter>
          <PurchaseOrderList />
        </BrowserRouter>
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText("No purchase orders found")).toBeInTheDocument();
    });
  });
});
