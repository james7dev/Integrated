import React from "react";

// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  PAGE_PORTAL_INVENTORY_PRODUCT_ITEM: "portal/inventory/:productId/:itemId",
  PORTAL_PREFIX: "portal",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  KivuI18nContext: React.createContext({}),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore, createSlice } from "@reduxjs/toolkit";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ProductItemList from "../ProductItemList";
import productItemReducer from "../../../store/slices/productItemSlice";
import { mockProduct } from "./testData/mockProducts";
import { mockProductItems } from "./testData/mockProductItems";

// ─── Hook mocks ─────────────────────────────────────────────────────────────

const mockMutate = jest.fn();
const mockMutateAsync = jest.fn();
const mockCreateItemMutateAsync = jest.fn();

// useGetProductItemList and useCreateProductItem are mocked at module level.
// mockMutate / mockMutateAsync are reassigned in beforeEach; the functions
// returned from the factory close over the variables so updates are reflected.
jest.mock("../../../hooks/api/useProductItem", () => ({
  useGetProductItemList: () => ({
    mutate: mockMutate,
    mutateAsync: mockMutateAsync,
    isPending: false
  }),
  useCreateProductItem: () => ({
    mutateAsync: mockCreateItemMutateAsync,
    isPending: false
  }),
  isUserCompanyAdmin: () => false
}));

// ─── Component mocks ────────────────────────────────────────────────────────

jest.mock("../ProductItemRow", () => ({
  __esModule: true,
  default: ({
    item,
    onView,
    onAddItems
  }: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    item: any;
    onView: (id: string) => void;
    onAddItems: (id: string) => void;
  }) => (
    <tr data-testid={`item-row-${item?.id}`}>
      <td>{item?.id}</td>
      <td>
        <button onClick={() => onView(item?.id)}>View</button>
        <button onClick={() => onAddItems(item?.id)}>Add Items</button>
      </td>
    </tr>
  )
}));

jest.mock("../NoProductItemsFound", () => ({
  __esModule: true,
  default: () => <div data-testid="no-items-found">No Items Found</div>
}));

jest.mock("../AddProductItemModal", () => ({
  __esModule: true,
  default: ({ open, onClose }: { open: boolean; onClose: () => void }) =>
    open ? (
      <div data-testid="add-item-modal">
        <button onClick={onClose}>Close Add Item</button>
      </div>
    ) : null
}));

jest.mock("../AddItemsInStockModal", () => ({
  __esModule: true,
  default: ({
    open,
    onClose,
    onConfirm
  }: {
    open: boolean;
    onClose: () => void;
    onConfirm: (qty: number, totalQty?: number) => Promise<void>;
  }) =>
    open ? (
      <div data-testid="add-items-modal">
        <button onClick={onClose}>Close Add Items</button>
        <button
          onClick={() => onConfirm(5, 10)}
          data-testid="confirm-add-items"
        >
          Confirm
        </button>
      </div>
    ) : null
}));

jest.mock("../../common/CommonLoader/CommonLoader", () => ({
  __esModule: true,
  default: ({ loadingMessage }: { loadingMessage: string }) => (
    <div data-testid="loader">{loadingMessage}</div>
  )
}));

// ─── Navigation mock ────────────────────────────────────────────────────────

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

// ─── Store helpers ───────────────────────────────────────────────────────────

interface MockEmployee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  profileImage: string;
  role: string;
  accountStatus: string;
  companyId: string;
  storeId: string;
}

const mockUserDetails: MockEmployee = {
  id: "user-1",
  firstName: "Test",
  lastName: "User",
  email: "test@example.com",
  phone: "0000000000",
  profileImage: "",
  role: "STORE_ADMIN",
  accountStatus: "ACTIVE",
  companyId: "COMP-001",
  storeId: "STORE-001"
};

const mockUserReducer = createSlice({
  name: "user",
  initialState: { userDetails: mockUserDetails },
  reducers: {}
}).reducer;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const createTestStore = (productItems: any[] = mockProductItems) =>
  configureStore({
    reducer: {
      productItems: productItemReducer,
      user: mockUserReducer
    },
    preloadedState: {
      productItems: {
        productItemList: productItems,
        // Use undefined rather than null — avoids type conflicts with the slice
        productItemDetail: undefined,
        companyAdminItemListStoreIdByCompany: {}
      }
    }
  });

// Fresh QueryClient per test — prevents cache/state pollution between tests
const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

// ─── Render helper ──────────────────────────────────────────────────────────

describe("ProductItemList", () => {
  const renderWithProviders = (
    product = mockProduct,
    store = createTestStore()
  ) => {
    const queryClient = createQueryClient();
    return render(
      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          {/* MemoryRouter gives full control over initial URL; no jsdom history side-effects */}
          <MemoryRouter>
            <ProductItemList product={product} />
          </MemoryRouter>
        </Provider>
      </QueryClientProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();
    mockMutate.mockReturnValue(undefined);
    // Resolves successfully so useEffect / handleAddItem don't throw
    mockMutateAsync.mockResolvedValue({});
    // Returns a string item ID matching what the component does with result.value
    mockCreateItemMutateAsync.mockResolvedValue("ITEM-NEW-001");
  });

  // ── Basic render ───────────────────────────────────────────────────────────

  it("renders product items list", () => {
    renderWithProviders();

    expect(screen.getByText("Product Items")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Search items...")).toBeInTheDocument();
    // The toolbar "Add Item" button is always present
    expect(screen.getAllByText("Add Item").length).toBeGreaterThan(0);
  });

  // ── Empty state ────────────────────────────────────────────────────────────

  it("displays no items found when list is empty", () => {
    const emptyStore = createTestStore([]);
    renderWithProviders(mockProduct, emptyStore);

    expect(screen.getByTestId("no-items-found")).toBeInTheDocument();
  });

  // ── Search / filter ────────────────────────────────────────────────────────

  it("debounced search calls API with nameSearch (server-side filter)", async () => {
    const itemsWithIds = [
      {
        ...mockProductItems[0],
        id: "ITEM-001",
        productId: mockProduct.id,
        lotNumber: "LOT-UNIQUE-ALPHA"
      },
      {
        ...mockProductItems[0],
        id: "ITEM-002",
        productId: mockProduct.id,
        lotNumber: "LOT-UNIQUE-BETA"
      }
    ];
    renderWithProviders(mockProduct, createTestStore(itemsWithIds));

    expect(screen.getByTestId("item-row-ITEM-001")).toBeInTheDocument();
    expect(screen.getByTestId("item-row-ITEM-002")).toBeInTheDocument();

    mockMutate.mockClear();

    const searchInput = screen.getByPlaceholderText("Search items...");
    fireEvent.change(searchInput, { target: { value: "LOT-UNIQUE-ALPHA" } });

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalledWith(
        expect.objectContaining({
          productId: mockProduct.id,
          nameSearch: "LOT-UNIQUE-ALPHA",
          page: 0,
          pageSize: 10
        })
      );
    });
  });

  // ── Add Item modal ─────────────────────────────────────────────────────────

  it("opens Add Item modal when Add Item button is clicked", async () => {
    renderWithProviders();

    const addButtons = screen.getAllByText("Add Item");
    fireEvent.click(addButtons[0]);

    await waitFor(() => {
      expect(screen.getByTestId("add-item-modal")).toBeInTheDocument();
    });
  });

  it("closes Add Item modal when its close button is clicked", async () => {
    renderWithProviders();

    fireEvent.click(screen.getAllByText("Add Item")[0]);

    await waitFor(() => {
      expect(screen.getByTestId("add-item-modal")).toBeInTheDocument();
    });

    // Disambiguate: each modal has a distinct close button label
    fireEvent.click(screen.getByText("Close Add Item"));

    await waitFor(() => {
      expect(screen.queryByTestId("add-item-modal")).not.toBeInTheDocument();
    });
  });

  // ── Add Items in Stock modal ───────────────────────────────────────────────

  it("opens Add Items in Stock modal when Add Items row button is clicked", async () => {
    renderWithProviders();

    // "Add Items" buttons are rendered inside ProductItemRow mocks
    const addItemsButton = screen.getAllByText("Add Items")[0];
    fireEvent.click(addItemsButton);

    await waitFor(() => {
      expect(screen.getByTestId("add-items-modal")).toBeInTheDocument();
    });
  });

  it("closes Add Items in Stock modal and clears selectedItemId on close", async () => {
    renderWithProviders();

    fireEvent.click(screen.getAllByText("Add Items")[0]);

    await waitFor(() => {
      expect(screen.getByTestId("add-items-modal")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("Close Add Items"));

    await waitFor(() => {
      expect(screen.queryByTestId("add-items-modal")).not.toBeInTheDocument();
    });
  });

  it("creates items and refreshes list on confirm", async () => {
    // The confirm flow requires:
    //   1. item.id is defined → setSelectedItemId(item.id) passes the !selectedItemId guard
    //   2. item.productId === mockProduct.id → passes the itemsForProduct filter so the
    //      row renders, AND lets handleConfirmAddItems find baseItem via list.find()
    const itemWithValidIds = {
      ...mockProductItems[0],
      id: "ITEM-001",
      productId: mockProduct.id
    };
    renderWithProviders(mockProduct, createTestStore([itemWithValidIds]));

    // Single "Add Items" button from the one ProductItemRow mock
    fireEvent.click(screen.getByText("Add Items"));

    await waitFor(() => {
      expect(screen.getByTestId("add-items-modal")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId("confirm-add-items"));

    await waitFor(() => {
      // onConfirm(5, 10) → component fires createProductItem.mutateAsync 5 times (quantity=5)
      expect(mockCreateItemMutateAsync).toHaveBeenCalledTimes(5);
      // component calls getProductItemList.mutateAsync to refresh the list after creation
      expect(mockMutateAsync).toHaveBeenCalled();
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────

  it("navigates to item detail when View is clicked", async () => {
    renderWithProviders();

    fireEvent.click(screen.getAllByText("View")[0]);

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalled();
    });
  });

  // ── Pagination ─────────────────────────────────────────────────────────────

  it("shows pagination when there are more than 10 items", () => {
    // Build 15 items that pass the productId filter:
    // itemsForProduct filters by item.productId === product.id
    const manyItems = Array.from({ length: 15 }, (_, i) => ({
      ...mockProductItems[0],
      // Override id (not itemId) so ProductItemRow mock key is correct
      id: `ITEM-${String(i + 1).padStart(3, "0")}`,
      // Ensure productId matches mockProduct.id so the useMemo filter keeps them
      productId: mockProduct.id
    }));

    renderWithProviders(mockProduct, createTestStore(manyItems));

    expect(
      screen.getByRole("navigation", { name: /pagination/i })
    ).toBeInTheDocument();
  });

  // ── API call on mount ──────────────────────────────────────────────────────

  it("calls API to fetch items on mount", () => {
    renderWithProviders();

    expect(mockMutate).toHaveBeenCalledWith({
      productId: mockProduct.id,
      nameSearch: undefined,
      status: undefined,
      page: 0,
      pageSize: 10
    });
  });
});
