import React from "react";

// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  PAGE_PORTAL_INVENTORY_PRODUCT_DETAIL: "inventory/products/:productId",
  PORTAL_PREFIX: "portal",
  KivuI18nContext: React.createContext({}),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  localizedPath: (path: string) => path,
  captureSentryException: jest.fn(),
  sendSentryLog: jest.fn(),
  SENTRY_LOG_LEVEL: {
    INFO: "info",
    WARN: "warn",
    ERROR: "error",
    DEBUG: "debug"
  }
}));

import {
  render,
  screen,
  fireEvent,
  waitFor,
  within
} from "@testing-library/react";
import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import productReducer from "../../../store/slices/productSlice";
import ProductList from "../ProductList";
import { Product } from "../types/products";
import { SellingMode } from "../enums/sellingMode";
import { initialProductListFilters } from "../filters";
import {
  captureSentryException,
  sendSentryLog
} from "@kivunova/kivufrontendcommon";

// Mock navigation
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

// Mock hooks
const mockGetProductListMutateAsync = jest.fn();

jest.mock("../../../hooks/api/useProduct", () => ({
  useGetProductList: () => ({
    mutateAsync: mockGetProductListMutateAsync,
    isPending: false
  }),
  useCreateProduct: () => ({
    mutateAsync: jest.fn(),
    isPending: false
  })
}));

jest.mock("../../../hooks/api/useProductItem", () => ({
  isUserCompanyAdmin: () => false
}));

jest.mock("../../../hooks/api/useCategory", () => ({
  useGetCategoryList: () => ({
    mutateAsync: jest.fn().mockResolvedValue([]),
    isPending: false
  })
}));

// Mock NoProductListFound component
jest.mock("../NoProductListFound", () => ({
  __esModule: true,
  default: () => <div>No products found</div>
}));

// Mock AddProductModal component
jest.mock("../AddProductModal", () => ({
  __esModule: true,
  default: ({ open, onClose }: { open: boolean; onClose: () => void }) =>
    open ? (
      <div data-testid="add-product-modal">
        <button onClick={onClose}>Close Modal</button>
      </div>
    ) : null
}));

// Mock ExportData component
jest.mock("../../common/ExportData/ExportData", () => ({
  __esModule: true,
  default: ({ buttonText }: { buttonText: string }) => (
    <button>{buttonText}</button>
  )
}));

// Mock export columns
jest.mock("../../common/constants/exportColumns", () => ({
  exportProductColumns: []
}));

jest.mock("../CompanyAdminInventoryStoreBar", () => ({
  __esModule: true,
  default: () => null
}));

describe("ProductList", () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  const mockProducts: Product[] = [
    {
      id: "PROD-001",
      name: "Product A",
      sellingMode: SellingMode.MEASURED,
      supplierId: "SUP-001",
      category: "Vapes",
      brandName: "BrandA",
      description: "High-quality vape product",
      baseUnit: "UNIT",
      isPartialSellingAllowed: true,
      createdAt: "",
      updatedAt: ""
    },
    {
      id: "PROD-002",
      name: "Product B",
      sellingMode: SellingMode.SINGLE_ITEM,
      supplierId: "SUP-002",
      category: "Accessories",
      brandName: "BrandB",
      description: "Premium accessory",
      baseUnit: "UNIT",
      isPartialSellingAllowed: false,
      createdAt: "",
      updatedAt: ""
    },
    {
      id: "PROD-003",
      name: "Product C",
      sellingMode: SellingMode.UNIT_BASED,
      supplierId: "SUP-001",
      category: "Vapes",
      brandName: "BrandC",
      description: "Quality vape liquid",
      baseUnit: "ML",
      isPartialSellingAllowed: true,
      createdAt: "",
      updatedAt: ""
    }
  ];

  const createMockStore = (products: Product[] = mockProducts) => {
    return configureStore({
      reducer: {
        products: productReducer,
        user: () => ({
          userDetails: {
            storeId: "store-123",
            companyId: "company-456"
          }
        })
      },
      preloadedState: {
        products: {
          productList: products,
          productDetail: undefined,
          productListRequest: { page: 0, size: 20 },
          productListFilterForm: initialProductListFilters,
          productListRefreshTrigger: 0,
          productListTotalElements: products.length,
          productListTotalPages: 1,
          productListCurrentPage: 0,
          productListPageSize: 20,
          companyAdminProductListStoreIdByCompany: {}
        }
      }
    });
  };

  const renderComponent = (products: Product[] = mockProducts) => {
    const store = createMockStore(products);
    return render(
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <ProductList />
          </BrowserRouter>
        </QueryClientProvider>
      </Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
    mockGetProductListMutateAsync.mockResolvedValue({});
  });

  describe("Rendering", () => {
    it("renders the products list title", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Products List")).toBeInTheDocument();
      });
    });

    it("renders all action buttons", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /add new product/i })
        ).toBeInTheDocument();
        expect(
          screen.getByRole("button", { name: /export/i })
        ).toBeInTheDocument();
      });
    });

    it("renders Filters button", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /filters/i })
        ).toBeInTheDocument();
      });
    });

    it("renders table with headers", async () => {
      renderComponent();

      const table = await screen.findByRole("table");
      await waitFor(() => {
        expect(within(table).getByText("Product Name")).toBeInTheDocument();
        expect(within(table).getByText("Supplier")).toBeInTheDocument();
        expect(within(table).getByText("Category")).toBeInTheDocument();
        expect(within(table).getByText("Selling mode")).toBeInTheDocument();
        expect(within(table).getByText("Actions")).toBeInTheDocument();
      });
    });

    it("renders all products in the table", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
        expect(screen.getByText("Product B")).toBeInTheDocument();
        expect(screen.getByText("Product C")).toBeInTheDocument();
      });
    });

    it("renders NoProductListFound when product list is empty", async () => {
      renderComponent([]);

      await waitFor(() => {
        expect(screen.getByText("No products found")).toBeInTheDocument();
      });
    });

    it("renders pagination", async () => {
      renderComponent();

      await waitFor(() => {
        const pagination = screen.getByRole("navigation");
        expect(pagination).toBeInTheDocument();
      });
    });
  });

  describe("Data Fetching", () => {
    it("fetches product list on mount", async () => {
      renderComponent();

      await waitFor(() => {
        expect(mockGetProductListMutateAsync).toHaveBeenCalledWith({
          page: 0,
          size: 20
        });
      });
    });

    it("handles fetch error gracefully", async () => {
      const networkError = new Error("Network error");
      mockGetProductListMutateAsync.mockRejectedValueOnce(networkError);

      renderComponent();

      await waitFor(() => {
        expect(captureSentryException).toHaveBeenCalledWith(
          "Failed to fetch product list",
          networkError,
          undefined,
          undefined
        );
      });
    });

    it("logs fetch start with sentry on mount", async () => {
      renderComponent();

      await waitFor(() => {
        expect(sendSentryLog).toHaveBeenCalledWith(
          "info",
          "Fetching product list",
          undefined,
          undefined,
          undefined,
          expect.objectContaining({ page: 0, size: 20 })
        );
      });
    });
  });

  describe("Filter panel", () => {
    it("opens filter panel and Apply triggers fetch with filters", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Products List")).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /filters/i }));

      await waitFor(() => {
        expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
      });

      const nameInput = screen.getByLabelText(/name/i);
      fireEvent.change(nameInput, { target: { value: "Product A" } });
      fireEvent.click(screen.getByRole("button", { name: /apply/i }));

      await waitFor(() => {
        expect(mockGetProductListMutateAsync).toHaveBeenLastCalledWith(
          expect.objectContaining({ name: "Product A" })
        );
      });
    });

    it("Clear button triggers fetch with empty filters", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Products List")).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /filters/i }));

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /clear/i })
        ).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /clear/i }));

      await waitFor(() => {
        expect(mockGetProductListMutateAsync).toHaveBeenLastCalledWith({
          page: 0,
          size: 20
        });
      });
    });
  });

  describe("Sorting Functionality", () => {
    it("sorts products by name in ascending order", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
      });

      const nameHeader = screen.getByText("Product Name");
      fireEvent.click(nameHeader);
      fireEvent.click(nameHeader);

      await waitFor(() => {
        const rows = screen.getAllByRole("row");
        const productRows = rows.slice(1);

        const firstRowText = productRows[0].textContent;
        const secondRowText = productRows[1].textContent;
        const thirdRowText = productRows[2].textContent;

        expect(firstRowText).toContain("Product A");
        expect(secondRowText).toContain("Product B");
        expect(thirdRowText).toContain("Product C");
      });
    });

    it("sorts products by name in descending order", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
      });

      const nameHeader = screen.getByText("Product Name");
      fireEvent.click(nameHeader);

      await waitFor(() => {
        const rows = screen.getAllByRole("row");
        const productRows = rows.slice(1);

        const firstRowText = productRows[0].textContent;
        const secondRowText = productRows[1].textContent;
        const thirdRowText = productRows[2].textContent;

        expect(firstRowText).toContain("Product C");
        expect(secondRowText).toContain("Product B");
        expect(thirdRowText).toContain("Product A");
      });
    });

    it("sorts products by selling mode ascending", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
      });

      const sellingModeHeader = screen.getByText("Selling mode");
      fireEvent.click(sellingModeHeader);

      const rows = screen.getAllByRole("row");
      const productRows = rows.slice(1);

      expect(within(productRows[0]).getByText("Product A")).toBeInTheDocument();
      expect(within(productRows[1]).getByText("Product B")).toBeInTheDocument();
      expect(within(productRows[2]).getByText("Product C")).toBeInTheDocument();
    });

    it("sorts products by selling mode descending", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
      });

      const sellingModeHeader = screen.getByText("Selling mode");
      fireEvent.click(sellingModeHeader);
      fireEvent.click(sellingModeHeader);

      const rows = screen.getAllByRole("row");
      const productRows = rows.slice(1);

      expect(within(productRows[0]).getByText("Product C")).toBeInTheDocument();
      expect(within(productRows[1]).getByText("Product B")).toBeInTheDocument();
      expect(within(productRows[2]).getByText("Product A")).toBeInTheDocument();
    });
  });

  describe("Selection Functionality", () => {
    it("selects individual product", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
      });

      const checkboxes = screen.getAllByRole("checkbox");
      const firstProductCheckbox = checkboxes[1];

      fireEvent.click(firstProductCheckbox);

      expect(firstProductCheckbox).toBeChecked();
    });

    it("deselects individual product", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
      });

      const checkboxes = screen.getAllByRole("checkbox");
      const firstProductCheckbox = checkboxes[1];

      fireEvent.click(firstProductCheckbox);
      expect(firstProductCheckbox).toBeChecked();

      fireEvent.click(firstProductCheckbox);
      expect(firstProductCheckbox).not.toBeChecked();
    });

    it("selects all products", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
      });

      const checkboxes = screen.getAllByRole("checkbox");
      const selectAllCheckbox = checkboxes[0];

      fireEvent.click(selectAllCheckbox);

      checkboxes.forEach((checkbox) => {
        expect(checkbox).toBeChecked();
      });
    });

    it("deselects all products", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
      });

      const checkboxes = screen.getAllByRole("checkbox");
      const selectAllCheckbox = checkboxes[0];

      fireEvent.click(selectAllCheckbox);
      fireEvent.click(selectAllCheckbox);

      checkboxes.forEach((checkbox) => {
        expect(checkbox).not.toBeChecked();
      });
    });

    it("shows indeterminate state when some products are selected", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
      });

      const checkboxes = screen.getAllByRole("checkbox");
      const firstProductCheckbox = checkboxes[1];

      fireEvent.click(firstProductCheckbox);

      await waitFor(() => {
        const selectAllCheckbox = screen.getAllByRole("checkbox")[0];
        expect(selectAllCheckbox.getAttribute("data-indeterminate")).toBe(
          "true"
        );
      });
    });
  });

  describe("Navigation", () => {
    it("navigates to product detail page when view button is clicked", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
      });

      const viewButtons = screen.getAllByRole("button", {
        name: /view product/i
      });
      expect(viewButtons.length).toBeGreaterThan(0);
      fireEvent.click(viewButtons[0]);

      expect(mockNavigate).toHaveBeenCalledWith(
        "portal/inventory/products/PROD-001"
      );
    });
  });

  describe("Add Product Modal", () => {
    it("opens add product modal when button is clicked", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Products List")).toBeInTheDocument();
      });

      const addButton = screen.getByRole("button", {
        name: /add new product/i
      });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(screen.getByTestId("add-product-modal")).toBeInTheDocument();
      });
    });

    it("closes add product modal", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Products List")).toBeInTheDocument();
      });

      const addButton = screen.getByRole("button", {
        name: /add new product/i
      });
      fireEvent.click(addButton);

      await waitFor(() => {
        expect(screen.getByTestId("add-product-modal")).toBeInTheDocument();
      });

      const closeButton = screen.getByRole("button", { name: /close modal/i });
      fireEvent.click(closeButton);

      await waitFor(() => {
        expect(
          screen.queryByTestId("add-product-modal")
        ).not.toBeInTheDocument();
      });
    });
  });

  describe("Product Display", () => {
    it("displays formatted selling mode per row", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Measured")).toBeInTheDocument();
        expect(screen.getByText("Single Item")).toBeInTheDocument();
        expect(screen.getByText("Unit Based (Piece)")).toBeInTheDocument();
      });
    });

    it("displays N/A for missing supplier", async () => {
      const productsWithMissingData: Product[] = [
        {
          ...mockProducts[0],
          supplierId: undefined
        }
      ];

      renderComponent(productsWithMissingData);

      await waitFor(() => {
        const naElements = screen.getAllByText("N/A");
        expect(naElements.length).toBeGreaterThan(0);
      });
    });

    it("displays dash when selling mode is missing", async () => {
      const productsWithMissingData: Product[] = [
        {
          ...mockProducts[0],
          sellingMode: undefined as unknown as SellingMode
        }
      ];

      renderComponent(productsWithMissingData);

      await waitFor(() => {
        const cells = screen.getAllByText("-");
        expect(cells.length).toBeGreaterThan(0);
      });
    });

    it("displays product avatars", async () => {
      renderComponent();

      await waitFor(() => {
        const avatars = screen.getAllByRole("img");
        expect(avatars.length).toBeGreaterThan(0);
      });
    });
  });

  describe("Responsive Behavior", () => {
    it("renders table with all columns on desktop", async () => {
      renderComponent();

      const table = await screen.findByRole("table");
      await waitFor(() => {
        expect(within(table).getByText("Product Name")).toBeInTheDocument();
        expect(within(table).getByText("Supplier")).toBeInTheDocument();
        expect(within(table).getByText("Category")).toBeInTheDocument();
        expect(within(table).getByText("Selling mode")).toBeInTheDocument();
      });
    });
  });

  describe("Combined Functionality", () => {
    it("sorting works on the product list", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
      });

      const sellingModeHeader = screen.getByText("Selling mode");
      fireEvent.click(sellingModeHeader);
      fireEvent.click(sellingModeHeader);

      const rows = screen.getAllByRole("row");
      const productRows = rows.slice(1);

      expect(within(productRows[0]).getByText("Product C")).toBeInTheDocument();
      expect(within(productRows[1]).getByText("Product B")).toBeInTheDocument();
      expect(within(productRows[2]).getByText("Product A")).toBeInTheDocument();
    });

    it("maintains selection after sorting", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Product A")).toBeInTheDocument();
      });

      const checkboxes = screen.getAllByRole("checkbox");
      const firstProductCheckbox = checkboxes[1];
      fireEvent.click(firstProductCheckbox);

      expect(firstProductCheckbox).toBeChecked();

      const nameHeader = screen.getByText("Product Name");
      fireEvent.click(nameHeader);
      fireEvent.click(nameHeader);

      const updatedCheckboxes = screen.getAllByRole("checkbox");
      const selectedCheckbox = updatedCheckboxes.find(
        (cb) => cb.checked && cb !== updatedCheckboxes[0]
      );
      expect(selectedCheckbox).toBeTruthy();
    });
  });
});
