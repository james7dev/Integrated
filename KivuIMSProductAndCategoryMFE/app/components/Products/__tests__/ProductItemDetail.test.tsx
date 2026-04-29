// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  PORTAL_PREFIX: "portal",
  PAGE_PORTAL_INVENTORY_PRODUCT_DETAIL: "inventory/products/:productId",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ProductItemDetail from "../ProductItemDetail";
import productItemReducer from "../../../store/slices/productItemSlice";
import { mockProductItem } from "./testData/mockProductItems";
import * as useProductItemHook from "../../../hooks/api/useProductItem";
import * as useProductHook from "../../../hooks/api/useProduct";

// Mock hooks - must be before imports that use them
const mockMutate = jest.fn();
const mockMutateAsync = jest.fn();
const mockGetProductDetailMutate = jest.fn();

const mockDeleteMutateAsync = jest.fn();

jest.mock("../../../hooks/api/useProductItem", () => ({
  useGetProductItemDetail: jest.fn(() => ({
    mutate: mockMutate,
    mutateAsync: mockMutateAsync,
    isPending: false
  })),
  useDeleteProductItem: jest.fn(() => ({
    mutateAsync: mockDeleteMutateAsync,
    isPending: false
  }))
}));

const mockProductForDetail = {
  id: "PROD-001",
  name: "BoomHigh Vape Cartridge",
  sellingMode: "SINGLE_ITEM",
  unit: "UNIT",
  isActive: true,
  createdAt: "2025-01-05T10:15:00Z",
  updatedAt: "2025-02-12T08:30:00Z"
};

jest.mock("../../../hooks/api/useProduct", () => ({
  useGetProductDetail: jest.fn(() => ({
    mutate: mockGetProductDetailMutate,
    isPending: false
  }))
}));

// Mock QRCodeSVG
jest.mock("qrcode.react", () => ({
  QRCodeSVG: ({ value }: { value: string }) => (
    <div data-testid="qr-code">{value}</div>
  )
}));

// Mock components
jest.mock("../NoProductItemDetailFound", () => ({
  __esModule: true,
  default: () => <div data-testid="not-found">Item Not Found</div>
}));

jest.mock("../EditProductItemModal", () => ({
  __esModule: true,
  default: () => null
}));

jest.mock("../../common/CommonLoader/CommonLoader", () => ({
  __esModule: true,
  default: ({ loadingMessage }: { loadingMessage: string }) => (
    <div data-testid="loader">{loadingMessage}</div>
  )
}));

// Mock navigation
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

// Ensure the stored productItem always has the fields the tests depend on.
// mockProductItem.id may be undefined in the shared mock data; we override it
// here so productItem.id renders in the title and the fields table is populated.
const withDefaults = (productItem: typeof mockProductItem | null) => {
  if (!productItem) return null;
  return {
    ...productItem,
    id: productItem.id ?? "ITEM-001",
    productId: productItem.productId ?? "PROD-001"
  };
};

const createTestStore = (
  productItem: typeof mockProductItem | null = mockProductItem
) =>
  configureStore({
    reducer: {
      productItems: productItemReducer,
      products: () => ({
        productList: [],
        productDetail: mockProductForDetail
      })
    },
    preloadedState: {
      productItems: {
        productItemList: [],
        // Use undefined rather than null to avoid Redux slice type conflicts
        productItemDetail: withDefaults(productItem) as typeof mockProductItem,
        companyAdminItemListStoreIdByCompany: {}
      }
    }
  });

// Helper to create a fresh QueryClient per test to avoid cache pollution
const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

/**
 * Find a label <p> element whose combined textContent matches "LabelName :" or "LabelName:".
 *
 * Why not use getByText with a custom function?
 * Each label <p> contains TWO separate text nodes: e.g. "Item ID" and "\n    :"
 * getByText's custom matcher receives each text node individually as _content,
 * NOT the full element content — so it cannot see the combined string "Item ID :".
 * The element?.textContent on the <p> parent IS the full string, but getByText
 * also visits ancestor <div> elements whose textContent is a superset, causing
 * "Found multiple elements" errors when the tag check is removed, or finding
 * nothing when tagName checks collide with how JSDOM reports element types.
 *
 * Querying document.querySelectorAll("p") directly and checking textContent
 * is the only reliable approach for multi-text-node elements.
 */
const findLabelElement = (label: string): Element | null => {
  const paragraphs = Array.from(document.querySelectorAll("p"));
  return (
    paragraphs.find((p) => {
      const normalized = p.textContent?.replace(/\s+/g, " ").trim() ?? "";
      return normalized === `${label} :` || normalized === `${label}:`;
    }) ?? null
  );
};

describe("ProductItemDetail", () => {
  const renderWithProviders = (id = "ITEM-001", store = createTestStore()) => {
    const queryClient = createQueryClient();
    return render(
      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          <MemoryRouter
            initialEntries={[`/portal/inventory/products/PROD-001/items/${id}`]}
          >
            <Routes>
              <Route
                path="/portal/inventory/products/:productId/items/:itemId"
                element={<ProductItemDetail />}
              />
            </Routes>
          </MemoryRouter>
        </Provider>
      </QueryClientProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();
    mockMutate.mockReturnValue(undefined);
    mockMutateAsync.mockResolvedValue({
      getProductItemDetail: {
        productItem: mockProductItem
      }
    });

    (useProductItemHook.useGetProductItemDetail as jest.Mock).mockReturnValue({
      mutate: mockMutate,
      mutateAsync: mockMutateAsync,
      isPending: false
    });

    (useProductHook.useGetProductDetail as jest.Mock).mockReturnValue({
      mutate: mockGetProductDetailMutate,
      isPending: false
    });

    mockDeleteMutateAsync.mockResolvedValue(true);
    (useProductItemHook.useDeleteProductItem as jest.Mock).mockReturnValue({
      mutateAsync: mockDeleteMutateAsync,
      isPending: false
    });
  });

  it("renders product item details", () => {
    renderWithProviders();

    // The h5 renders "Product Item: ITEM-001" — the id is a sibling text node
    // so we match the prefix in the h5 and the id value separately
    expect(screen.getByText(/product item/i)).toBeInTheDocument();

    // productItem.id "ITEM-001" appears in the h5 sibling text node and in the
    // "Item ID" value cell — at least one instance must be present
    expect(screen.getAllByText("ITEM-001").length).toBeGreaterThan(0);

    // The "Item ID" label <p> has two text nodes ("Item ID" + "\n    :")
    // so we query all <p> elements and inspect combined textContent directly
    expect(findLabelElement("Item ID")).toBeInTheDocument();
  });

  it("shows loading state", () => {
    (
      useProductItemHook.useGetProductItemDetail as jest.Mock
    ).mockReturnValueOnce({
      mutate: mockMutate,
      mutateAsync: mockMutateAsync,
      isPending: true
    });

    renderWithProviders();

    expect(screen.getByTestId("loader")).toBeInTheDocument();
    expect(
      screen.getByText("Fetching product item details...")
    ).toBeInTheDocument();
  });

  it("shows not found when item is null", () => {
    const emptyStore = createTestStore(null);
    renderWithProviders("ITEM-999", emptyStore);

    expect(screen.getByTestId("not-found")).toBeInTheDocument();
  });

  it("displays all item fields", () => {
    renderWithProviders();

    // Each label <p> contains two text nodes e.g. "Status" + "\n    :"
    // getByText cannot match across multiple text nodes within one element,
    // so we query <p> elements directly and check combined textContent.
    expect(findLabelElement("Status")).toBeInTheDocument();
    expect(findLabelElement("Total Quantity")).toBeInTheDocument();
    expect(findLabelElement("Remaining Quantity")).toBeInTheDocument();
    expect(findLabelElement("Lot Number")).toBeInTheDocument();
  });

  it("opens QR code modal when View QR Code button is clicked", async () => {
    renderWithProviders();

    const qrButton = screen.getByRole("button", { name: /view qr code/i });
    fireEvent.click(qrButton);

    await waitFor(() => {
      expect(screen.getByTestId("qr-code")).toBeInTheDocument();
    });
  });

  it("closes QR code modal when close button is clicked", async () => {
    renderWithProviders();

    const qrButton = screen.getByRole("button", { name: /view qr code/i });
    fireEvent.click(qrButton);

    await waitFor(() => {
      expect(screen.getByTestId("qr-code")).toBeInTheDocument();
    });

    // The close IconButton contains CloseIcon — find it via the SVG test id
    const closeButton = screen.getByTestId("CloseIcon").closest("button");
    expect(closeButton).toBeInTheDocument();
    if (closeButton) {
      fireEvent.click(closeButton);
    }

    await waitFor(() => {
      expect(screen.queryByTestId("qr-code")).not.toBeInTheDocument();
    });
  });

  it("navigates back when Back button is clicked", () => {
    renderWithProviders();

    // The Back element is a Box with component="button" — find by text then walk up to button
    const backButton = screen.getByText(/back/i).closest("button");
    expect(backButton).toBeInTheDocument();
    if (backButton) {
      fireEvent.click(backButton);
    }

    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });

  it("displays formatted values correctly", () => {
    renderWithProviders();

    expect(screen.getByText("$15.00")).toBeInTheDocument(); // purchasePrice
    expect(screen.getByText("$20.50")).toBeInTheDocument(); // salesPrice
    expect(screen.getByText("0.15 kg")).toBeInTheDocument(); // weight
    expect(screen.getByText("4.2 cm")).toBeInTheDocument(); // height
  });
});
