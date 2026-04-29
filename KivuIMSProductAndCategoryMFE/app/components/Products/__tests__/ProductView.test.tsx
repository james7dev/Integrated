import React from "react";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  KivuI18nContext: React.createContext({
    language: "en",
    defaultLang: "en"
  }),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import ProductView from "../ProductView";
import { Product } from "../types/products";
import { SellingMode } from "../enums/sellingMode";

// Mock hooks
const mockGetProductDetailMutateAsync = jest.fn();

jest.mock("../../../hooks/api/useProduct", () => ({
  useGetProductDetail: () => ({
    mutateAsync: mockGetProductDetailMutateAsync,
    isPending: false
  }),
  useHasActiveProductItems: () => ({
    hasActive: false,
    loading: false
  })
}));

// Mock NoProductDetailFound component
jest.mock("../NoProductDetailFound", () => ({
  __esModule: true,
  default: () => <div>No product detail found</div>
}));

// Mock EditProductModal component
jest.mock("../EditProductModal", () => ({
  __esModule: true,
  default: ({
    open,
    onClose,
    product
  }: {
    open: boolean;
    onClose: () => void;
    product: Product;
  }) =>
    open ? (
      <div data-testid="edit-product-modal">
        <div data-testid="modal-product-name">{product.name}</div>
        <button onClick={onClose}>Close Edit Modal</button>
      </div>
    ) : null
}));

// Mock DeleteProductModal component
jest.mock("../DeleteProductModal", () => ({
  __esModule: true,
  default: ({
    open,
    onClose,
    product
  }: {
    open: boolean;
    onClose: () => void;
    product: Product;
  }) =>
    open ? (
      <div data-testid="delete-product-modal">
        <div data-testid="modal-product-name">{product.name}</div>
        <button onClick={onClose}>Close Delete Modal</button>
      </div>
    ) : null
}));

// Mock ProductTabsConfig
jest.mock("../constants/productTabsConfig", () => ({
  ProductTabsConfig: (product: Product) => [
    {
      id: 0,
      defaultLabel: "Overview",
      ariaControls: "product-tabpanel-0",
      content: <div>Overview Content for {product.name}</div>
    },
    {
      id: 1,
      defaultLabel: "Stock",
      ariaControls: "product-tabpanel-1",
      content: <div>Stock Content</div>
    },
    {
      id: 2,
      defaultLabel: "History",
      ariaControls: "product-tabpanel-2",
      content: <div>History Content</div>
    }
  ]
}));

describe("ProductView", () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  const mockProduct: Product = {
    id: "PROD-001",
    name: "Test Product",
    sellingMode: SellingMode.SINGLE_ITEM,
    supplierId: "SUP-001",
    category: "Vapes",
    minSalesPrice: 120,
    brandName: "BrandA",
    description: "High-quality vape product",
    baseUnit: "UNIT",
    isPartialSellingAllowed: true,
    storeId: "STORE-001",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z"
  };

  const createMockStore = (product: Product | null = mockProduct) => {
    return configureStore({
      reducer: {
        products: () => ({
          productDetail: product
        })
      }
    });
  };

  const renderComponent = (
    productId: string = "PROD-001",
    product: Product | null = mockProduct
  ) => {
    const store = createMockStore(product);
    return render(
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter initialEntries={[`/products/${productId}`]}>
            <Routes>
              <Route path="/products/:productId" element={<ProductView />} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
    mockGetProductDetailMutateAsync.mockResolvedValue({
      getProductDetail: {
        code: "SUCCESS",
        product: mockProduct
      }
    });
  });

  describe("Rendering", () => {
    it("renders the product name as header", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByText("Test Product")).toBeInTheDocument();
      });
    });

    it("renders Edit button with translated label", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /edit/i })
        ).toBeInTheDocument();
      });
    });

    it("renders Delete button with translated label", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /delete/i })
        ).toBeInTheDocument();
      });
    });

    it("renders all tabs", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("tab", { name: /overview/i })
        ).toBeInTheDocument();
        expect(screen.getByRole("tab", { name: /stock/i })).toBeInTheDocument();
        expect(
          screen.getByRole("tab", { name: /history/i })
        ).toBeInTheDocument();
      });
    });

    it("renders NoProductDetailFound when product is null", async () => {
      renderComponent("PROD-001", null);

      await waitFor(() => {
        expect(screen.getByText("No product detail found")).toBeInTheDocument();
      });
    });

    it("renders the default tab content (Overview)", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByText(/Overview Content for Test Product/i)
        ).toBeInTheDocument();
      });
    });
  });

  describe("Data Fetching", () => {
    it("fetches product detail on mount", async () => {
      renderComponent("PROD-001");

      await waitFor(() => {
        expect(mockGetProductDetailMutateAsync).toHaveBeenCalledWith({
          id: "PROD-001"
        });
      });
    });

    it("handles fetch error gracefully", async () => {
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
      mockGetProductDetailMutateAsync.mockRejectedValueOnce(
        new Error("Network error")
      );

      renderComponent("PROD-001");

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          "Failed to fetch product details",
          expect.any(Error)
        );
      });

      consoleErrorSpy.mockRestore();
    });

    it("does not fetch product detail when productId is undefined", async () => {
      mockGetProductDetailMutateAsync.mockClear();

      const store = createMockStore();
      render(
        <Provider store={store}>
          <QueryClientProvider client={queryClient}>
            <MemoryRouter initialEntries={["/products/"]}>
              <Routes>
                <Route path="/products/:productId?" element={<ProductView />} />
              </Routes>
            </MemoryRouter>
          </QueryClientProvider>
        </Provider>
      );

      await waitFor(() => {
        expect(mockGetProductDetailMutateAsync).not.toHaveBeenCalled();
      });
    });
  });

  describe("Tab Navigation", () => {
    it("displays Overview tab content by default", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByText(/Overview Content for Test Product/i)
        ).toBeInTheDocument();
        expect(screen.queryByText("Stock Content")).not.toBeInTheDocument();
        expect(screen.queryByText("History Content")).not.toBeInTheDocument();
      });
    });

    it("switches to Stock tab when clicked", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByRole("tab", { name: /stock/i })).toBeInTheDocument();
      });

      const stockTab = screen.getByRole("tab", { name: /stock/i });
      fireEvent.click(stockTab);

      await waitFor(() => {
        expect(screen.getByText("Stock Content")).toBeInTheDocument();
        expect(screen.queryByText(/Overview Content/i)).not.toBeInTheDocument();
      });
    });

    it("switches to History tab when clicked", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("tab", { name: /history/i })
        ).toBeInTheDocument();
      });

      const historyTab = screen.getByRole("tab", { name: /history/i });
      fireEvent.click(historyTab);

      await waitFor(() => {
        expect(screen.getByText("History Content")).toBeInTheDocument();
        expect(screen.queryByText(/Overview Content/i)).not.toBeInTheDocument();
      });
    });

    it("can switch between tabs multiple times", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("tab", { name: /overview/i })
        ).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("tab", { name: /stock/i }));
      await waitFor(() => {
        expect(screen.getByText("Stock Content")).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("tab", { name: /history/i }));
      await waitFor(() => {
        expect(screen.getByText("History Content")).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("tab", { name: /overview/i }));
      await waitFor(() => {
        expect(
          screen.getByText(/Overview Content for Test Product/i)
        ).toBeInTheDocument();
      });
    });

    it("sets correct ARIA attributes on tabs", async () => {
      renderComponent();

      await waitFor(() => {
        const overviewTab = screen.getByRole("tab", { name: /overview/i });
        expect(overviewTab).toHaveAttribute("id", "product-tab-0");
        expect(overviewTab).toHaveAttribute(
          "aria-controls",
          "product-tabpanel-0"
        );
      });
    });
  });

  describe("Edit Product Modal", () => {
    it("opens edit modal when Edit button is clicked", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /edit/i })
        ).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /edit/i }));

      await waitFor(() => {
        expect(screen.getByTestId("edit-product-modal")).toBeInTheDocument();
      });
    });

    it("passes correct product to edit modal", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /edit/i })
        ).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /edit/i }));

      await waitFor(() => {
        expect(screen.getByTestId("modal-product-name")).toHaveTextContent(
          "Test Product"
        );
      });
    });

    it("closes edit modal when close button is clicked", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /edit/i })
        ).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /edit/i }));

      await waitFor(() => {
        expect(screen.getByTestId("edit-product-modal")).toBeInTheDocument();
      });

      fireEvent.click(
        screen.getByRole("button", { name: /close edit modal/i })
      );

      await waitFor(() => {
        expect(
          screen.queryByTestId("edit-product-modal")
        ).not.toBeInTheDocument();
      });
    });
  });

  describe("Delete Product Modal", () => {
    it("opens delete modal when Delete button is clicked", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /delete/i })
        ).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /delete/i }));

      await waitFor(() => {
        expect(screen.getByTestId("delete-product-modal")).toBeInTheDocument();
      });
    });

    it("passes correct product to delete modal", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /delete/i })
        ).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /delete/i }));

      await waitFor(() => {
        expect(screen.getByTestId("modal-product-name")).toHaveTextContent(
          "Test Product"
        );
      });
    });

    it("closes delete modal when close button is clicked", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /delete/i })
        ).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /delete/i }));

      await waitFor(() => {
        expect(screen.getByTestId("delete-product-modal")).toBeInTheDocument();
      });

      fireEvent.click(
        screen.getByRole("button", { name: /close delete modal/i })
      );

      await waitFor(() => {
        expect(
          screen.queryByTestId("delete-product-modal")
        ).not.toBeInTheDocument();
      });
    });
  });

  describe("Button Styling", () => {
    it("renders Edit button with correct icon", async () => {
      renderComponent();

      await waitFor(() => {
        const editButton = screen.getByRole("button", { name: /edit/i });
        expect(editButton).toBeInTheDocument();
        const icon = editButton.querySelector(
          'svg[data-testid="EditOutlinedIcon"]'
        );
        expect(icon).toBeInTheDocument();
      });
    });

    it("renders Delete button with correct icon", async () => {
      renderComponent();

      await waitFor(() => {
        const deleteButton = screen.getByRole("button", { name: /delete/i });
        expect(deleteButton).toBeInTheDocument();
        const icon = deleteButton.querySelector(
          'svg[data-testid="DeleteOutlineOutlinedIcon"]'
        );
        expect(icon).toBeInTheDocument();
      });
    });
  });

  describe("Combined Functionality", () => {
    it("maintains tab state when opening and closing modals", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByRole("tab", { name: /stock/i })).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("tab", { name: /stock/i }));

      await waitFor(() => {
        expect(screen.getByText("Stock Content")).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /edit/i }));

      await waitFor(() => {
        expect(screen.getByTestId("edit-product-modal")).toBeInTheDocument();
      });

      fireEvent.click(
        screen.getByRole("button", { name: /close edit modal/i })
      );

      await waitFor(() => {
        expect(screen.getByText("Stock Content")).toBeInTheDocument();
      });
    });

    it("can open edit modal and then delete modal", async () => {
      renderComponent();

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /edit/i })
        ).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /edit/i }));

      await waitFor(() => {
        expect(screen.getByTestId("edit-product-modal")).toBeInTheDocument();
      });

      fireEvent.click(
        screen.getByRole("button", { name: /close edit modal/i })
      );

      await waitFor(() => {
        expect(
          screen.queryByTestId("edit-product-modal")
        ).not.toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: /delete/i }));

      await waitFor(() => {
        expect(screen.getByTestId("delete-product-modal")).toBeInTheDocument();
      });
    });
  });

  describe("Accessibility", () => {
    it("has proper ARIA labels on tab panels", async () => {
      renderComponent();

      await waitFor(() => {
        const tabPanel = screen.getByRole("tabpanel");
        expect(tabPanel).toHaveAttribute("id", "product-tabpanel-0");
        expect(tabPanel).toHaveAttribute("aria-labelledby", "product-tab-0");
      });
    });

    it("updates aria-labelledby when switching tabs", async () => {
      renderComponent();

      await waitFor(() => {
        expect(screen.getByRole("tab", { name: /stock/i })).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("tab", { name: /stock/i }));

      await waitFor(() => {
        const tabPanel = screen.getByRole("tabpanel");
        expect(tabPanel).toHaveAttribute("id", "product-tabpanel-1");
        expect(tabPanel).toHaveAttribute("aria-labelledby", "product-tab-1");
      });
    });
  });
});
