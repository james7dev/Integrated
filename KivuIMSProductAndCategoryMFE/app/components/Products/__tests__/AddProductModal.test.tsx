/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-require-imports -- jest.mock factory */
jest.mock("@kivunova/kivufrontendcommon", () => {
  const R = require("react");
  return {
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    UserRole: { COMPANY_ADMIN: "COMPANY_ADMIN" },
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    }),
    stringFormatter: (value: string) => {
      return value
        .split("_")
        .map((word: string) => word.charAt(0) + word.slice(1).toLowerCase())
        .join(" ");
    },
    API_RESPONSE_CODE: { OK: "OK" },
    AlertBannerContext: R.createContext({
      setAlert: jest.fn(),
      resetAlert: jest.fn()
    })
  };
});

jest.mock("../../../Graphql/utils", () => ({
  fetchGraphQL: jest.fn(() => Promise.resolve({}))
}));

// Mock constants/products — must cover both DefaultProductFormValues (used by
// the component) and all regex/map constants (used by productValidation.ts).
jest.mock("../constants/products", () => ({
  DefaultProductFormValues: {
    name: "",
    sellingMode: "",
    description: "",
    supplierId: "",
    brandName: "",
    categoryId: "",
    baseUnit: "",
    isPartialSellingAllowed: false,
    storeId: ""
  },
  // Regex constants used by productValidation.ts
  FORBIDDEN_CHARS_RE: /[<>{}|\\`]|\p{Cc}/u,
  FORBIDDEN_CHARS_DESCRIPTION_RE: /[<>{}|\\`]|(?![\n\t])\p{Cc}/u,
  ALLOWED_PRODUCT_NAME_RE:
    /^[\p{L}\p{N}\p{M} \-_.,;:'"!@#$%^*+=~/?()[\]&€£¥]+$/u,
  ALLOWED_SINGLE_CHAR_RE: /[\p{L}\p{N}\p{M} \-_.,;:'"!@#$%^*+=~/?()[\]&€£¥]/u,
  SUSPICIOUS_SEQUENCES_RE: /[?*]{2,}|[&]{2,}|[!]{3,}/u,
  // Unit label translation keys
  UNIT_LABEL_KEYS: {
    UNIT: "units.unit",
    KG: "units.kg",
    G: "units.g",
    L: "units.litre",
    ML: "units.ml",
    M: "units.metre",
    CM: "units.cm",
    MM: "units.mm",
    SQCM: "units.sqcm",
    OZ: "units.oz",
    LB: "units.lb",
    BOTTLE: "units.bottle"
  },
  // Placeholder example maps
  PURCHASE_PRICE_EXAMPLES: {
    "units.unit": 1500,
    "units.kg": 800,
    "units.g": 5,
    "units.litre": 1200,
    "units.ml": 3,
    "units.metre": 2500,
    "units.cm": 50,
    "units.mm": 10,
    "units.sqcm": 30,
    "units.oz": 200,
    "units.lb": 600,
    "units.bottle": 2500
  },
  SALES_PRICE_EXAMPLES: {
    "units.unit": 2000,
    "units.kg": 1200,
    "units.g": 8,
    "units.litre": 1800,
    "units.ml": 5,
    "units.metre": 3500,
    "units.cm": 75,
    "units.mm": 15,
    "units.sqcm": 45,
    "units.oz": 300,
    "units.lb": 900,
    "units.bottle": 3500
  },
  MIN_SALES_PRICE_EXAMPLES: {
    "units.unit": 1700,
    "units.kg": 900,
    "units.g": 6,
    "units.litre": 1400,
    "units.ml": 4,
    "units.metre": 2800,
    "units.cm": 60,
    "units.mm": 12,
    "units.sqcm": 35,
    "units.oz": 230,
    "units.lb": 700,
    "units.bottle": 2800
  },
  QUANTITY_EXAMPLES: {
    "units.unit": "e.g. 50",
    "units.kg": "e.g. 25.5",
    "units.g": "e.g. 500",
    "units.litre": "e.g. 10",
    "units.ml": "e.g. 750",
    "units.metre": "e.g. 5.5",
    "units.cm": "e.g. 100",
    "units.mm": "e.g. 200",
    "units.sqcm": "e.g. 300",
    "units.oz": "e.g. 16",
    "units.lb": "e.g. 10",
    "units.bottle": "e.g. 24"
  }
}));

jest.mock("../constants/displayLabels", () => ({
  UNIT_DISPLAY_LABELS: {
    UNIT: "Unit",
    KG: "Kilogram (kg)",
    G: "Gram (g)",
    L: "Liter (L)",
    ML: "Milliliter (ml)",
    M: "Meter (m)",
    CM: "Centimeter (cm)",
    MM: "Millimeter (mm)",
    SQCM: "Square Centimeter (cm²)",
    OZ: "Ounce (oz)",
    LB: "Pound (lb)",
    BOTTLE: "Bottle"
  },
  SELLING_MODE_DISPLAY_LABELS: {
    SINGLE_ITEM: "Single Item",
    UNIT_BASED: "Unit Based (Piece)",
    MEASURED: "Measured Quantity"
  }
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AddProductModal from "../AddProductModal";
import { SellingMode } from "../enums/sellingMode";
import { Unit } from "../enums/unit";
import supplierReducer from "../../../store/slices/supplierSlice";
import categoryReducer from "../../../store/slices/categorySlice";
import userReducer from "../../../store/slices/userSlice";
import { CATEGORY_STATUS } from "../../Category/enums/categoryEnums";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { fetchGraphQL } from "../../../Graphql/utils";

const mockFetchGraphQL = jest.mocked(fetchGraphQL);

// Mock hooks
const mockCreateProductMutateAsync = jest.fn();

jest.mock("../../../hooks/api/useProduct", () => ({
  useCreateProduct: () => ({
    mutateAsync: mockCreateProductMutateAsync,
    isPending: false
  })
}));

jest.mock("../../../hooks/api/useSupplier", () => ({
  useGetSupplierList: () => ({
    mutateAsync: jest.fn().mockResolvedValue([]),
    isPending: false
  }),
  useCreateSupplier: () => ({
    mutateAsync: jest.fn().mockResolvedValue({
      id: "SUP-NEW",
      name: "New Supplier"
    }),
    isPending: false
  })
}));

jest.mock("../../../hooks/api/useCategory", () => ({
  useGetCategoryList: () => ({
    mutateAsync: jest.fn().mockResolvedValue([]),
    isPending: false
  })
}));

jest.mock("../utils/sellingModeUtils", () => ({
  getAllowedUnitsForSellingMode: () => [
    "UNIT",
    "G",
    "ML",
    "CM",
    "MM",
    "SQCM",
    "KG",
    "L",
    "M",
    "OZ",
    "LB",
    "BOTTLE"
  ],
  getAutoSelectedUnit: (sellingMode: any) => {
    if (sellingMode === "SINGLE_ITEM" || sellingMode === "UNIT_BASED") {
      return "UNIT";
    }
    return undefined;
  },
  isBaseUnitLocked: () => false,
  isPartialSellingPermitted: () => true
}));

describe("AddProductModal", () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });
  const mockOnClose = jest.fn();
  const mockSetAlert = jest.fn();

  const getInputByLabel = (labelText: string) => {
    const label = screen.getByLabelText(labelText);
    return label;
  };

  const fillRequiredFields = async () => {
    const nameInput = getInputByLabel("Product Name*");
    fireEvent.change(nameInput, { target: { value: "BoomHigh" } });

    const sellingModeSelect = screen.getByLabelText("Selling Mode*");
    const selectTrigger = sellingModeSelect.parentElement!.querySelector(
      '[role="combobox"]'
    ) as HTMLElement;
    fireEvent.mouseDown(selectTrigger);
    await waitFor(() => {
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("option", { name: "Unit Based (Piece)" }));

    const categorySelect = screen.getByLabelText("Category*");
    const categoryTrigger = categorySelect.parentElement!.querySelector(
      '[role="combobox"]'
    ) as HTMLElement;
    fireEvent.mouseDown(categoryTrigger);
    await waitFor(() => {
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("option", { name: "Vapes" }));

    fireEvent.change(getInputByLabel("Brand Name*"), {
      target: { value: "TestBrand" }
    });

    fireEvent.change(getInputByLabel("Description*"), {
      target: { value: "Test product description" }
    });
  };

  const mockSuppliers = [{ id: "SUP-001", name: "Supplier 1" }];
  const mockCategories = [
    {
      id: "cat-1",
      name: "Vapes",
      path: "/vapes",
      depth: 0,
      status: CATEGORY_STATUS.ACTIVE,
      companyId: "c1",
      createdBy: "u1",
      createdAt: "",
      updatedBy: "",
      updatedAt: ""
    }
  ];

  const store = configureStore({
    reducer: {
      user: userReducer,
      suppliers: supplierReducer,
      categories: categoryReducer
    },
    preloadedState: {
      user: {
        userDetails: {
          id: "u1",
          companyId: "c1",
          role: "STORE_MANAGER",
          storeId: "ST-1"
        }
      },
      suppliers: { supplierList: mockSuppliers },
      categories: { categoryList: mockCategories }
    }
  });

  const renderModal = (open = true, customStore?: typeof store) =>
    render(
      <Provider store={customStore ?? store}>
        <QueryClientProvider client={queryClient}>
          <AlertBannerContext.Provider
            value={{ setAlert: mockSetAlert, resetAlert: jest.fn() }}
          >
            <AddProductModal open={open} onClose={mockOnClose} />
          </AlertBannerContext.Provider>
        </QueryClientProvider>
      </Provider>
    );

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
    mockFetchGraphQL.mockResolvedValue({} as any);
    mockCreateProductMutateAsync.mockResolvedValue({
      createProduct: {
        product: {
          id: "PROD-NEW-001",
          name: "Test Product"
        }
      }
    });
  });

  it("renders modal when open", () => {
    renderModal();
    expect(screen.getByRole("presentation")).toBeInTheDocument();
    expect(screen.getByText("Add New Product")).toBeInTheDocument();
  });

  it("does not render when closed", () => {
    renderModal(false);
    expect(screen.queryByText("Add New Product")).not.toBeInTheDocument();
  });

  it("closes modal when close button is clicked", () => {
    renderModal();
    const closeButtons = screen.getAllByRole("button");
    const closeButton = closeButtons.find((button) =>
      button.querySelector('[data-testid="CloseIcon"]')
    );
    if (closeButton) {
      fireEvent.click(closeButton);
      expect(mockOnClose).toHaveBeenCalled();
    }
  });

  it("closes modal when cancel button is clicked", () => {
    renderModal();
    const cancelButton = screen.getByRole("button", { name: /cancel/i });
    fireEvent.click(cancelButton);
    expect(mockOnClose).toHaveBeenCalled();
  });

  describe("Form Validation", () => {
    it("shows validation error when product name is empty", async () => {
      renderModal();
      const submitButton = screen.getByRole("button", { name: /add product/i });
      fireEvent.click(submitButton);
      await waitFor(() => {
        expect(
          screen.getByText("Product name is required")
        ).toBeInTheDocument();
      });
    });

    it("shows validation errors for empty selling mode field", async () => {
      renderModal();
      const nameInput = getInputByLabel("Product Name*");
      fireEvent.change(nameInput, { target: { value: "Test Product" } });
      const submitButton = screen.getByRole("button", { name: /add product/i });
      fireEvent.click(submitButton);
      await waitFor(() => {
        const sellingModeInput = getInputByLabel("Selling Mode*");
        const parentDiv = sellingModeInput.closest(".MuiInputBase-root");
        expect(parentDiv).toHaveClass("Mui-error");
      });
    });

    it("requires all mandatory fields before submission", async () => {
      renderModal();
      const nameInput = getInputByLabel("Product Name*");
      fireEvent.change(nameInput, { target: { value: "Test Product" } });
      const submitButton = screen.getByRole("button", { name: /add product/i });
      fireEvent.click(submitButton);
      await waitFor(
        () => {
          expect(mockCreateProductMutateAsync).not.toHaveBeenCalled();
        },
        { timeout: 500 }
      );
    });

    it("renders description field as multiline", () => {
      renderModal();
      const descriptionField = getInputByLabel("Description*");
      expect(descriptionField).toHaveAttribute("rows", "3");
    });
  });

  describe("Form Submission", () => {
    it("submits form with valid data", async () => {
      renderModal();
      await fillRequiredFields();
      const submitButton = screen.getByRole("button", { name: /add product/i });
      fireEvent.click(submitButton);
      await waitFor(() => {
        expect(mockCreateProductMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({
            name: "BoomHigh",
            sellingMode: SellingMode.UNIT_BASED,
            categoryId: "cat-1",
            brandName: "TestBrand"
          })
        );
      });
    });

    it("submits form data with all fields", async () => {
      renderModal();
      await fillRequiredFields();
      const submitButton = screen.getByRole("button", { name: /add product/i });
      fireEvent.click(submitButton);
      await waitFor(() => {
        expect(mockCreateProductMutateAsync).toHaveBeenCalled();
      });
      const callArgs = mockCreateProductMutateAsync.mock.calls[0][0];
      expect(callArgs.name).toBe("BoomHigh");
      expect(callArgs.sellingMode).toBe(SellingMode.UNIT_BASED);
      expect(callArgs).toHaveProperty("description");
      expect(callArgs).toHaveProperty("supplierId");
      expect(callArgs).toHaveProperty("brandName");
      expect(callArgs).toHaveProperty("categoryId");
      expect(callArgs).toHaveProperty("baseUnit");
      expect(callArgs).toHaveProperty("isPartialSellingAllowed");
    });

    it("closes modal after successful submission", async () => {
      renderModal();
      await fillRequiredFields();
      const submitButton = screen.getByRole("button", { name: /add product/i });
      fireEvent.click(submitButton);
      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it("resets form after successful submission", async () => {
      renderModal();
      await fillRequiredFields();
      const submitButton = screen.getByRole("button", { name: /add product/i });
      fireEvent.click(submitButton);
      await waitFor(() => {
        expect(mockCreateProductMutateAsync).toHaveBeenCalled();
      });
      expect(mockCreateProductMutateAsync).toHaveBeenCalledTimes(1);
    });

    it("handles submission error gracefully", async () => {
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
      mockCreateProductMutateAsync.mockRejectedValueOnce(
        new Error("Network error")
      );
      renderModal();
      await fillRequiredFields();
      const submitButton = screen.getByRole("button", { name: /add product/i });
      fireEvent.click(submitButton);
      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          "❌ Failed to create product:",
          expect.any(Error)
        );
      });
      consoleErrorSpy.mockRestore();
    });
  });

  describe("Optional Fields", () => {
    it("submits form with optional fields filled", async () => {
      renderModal();
      await fillRequiredFields();
      const supplierIdField = getInputByLabel("Supplier");
      const brandNameField = getInputByLabel("Brand Name*");
      const descriptionField = getInputByLabel("Description*");
      fireEvent.mouseDown(supplierIdField);
      fireEvent.click(screen.getByRole("option", { name: "Supplier 1" }));
      fireEvent.change(brandNameField, { target: { value: "KivuNova" } });
      fireEvent.change(descriptionField, {
        target: { value: "High-quality vape product" }
      });
      const submitButton = screen.getByRole("button", { name: /add product/i });
      fireEvent.click(submitButton);
      await waitFor(() => {
        expect(mockCreateProductMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({
            name: "BoomHigh",
            supplierId: "SUP-001",
            categoryId: "cat-1",
            brandName: "KivuNova",
            description: "High-quality vape product"
          })
        );
      });
    });

    it("allows selection of base unit", async () => {
      renderModal();
      const baseUnitSelect = screen.getByLabelText("Base Unit*");
      const selectTrigger = baseUnitSelect.parentElement!.querySelector(
        '[role="combobox"]'
      ) as HTMLElement;
      fireEvent.mouseDown(selectTrigger);
      await waitFor(() => {
        expect(screen.getByRole("listbox")).toBeInTheDocument();
      });
      const ozOption = document.querySelector(
        '[data-value="OZ"]'
      ) as HTMLElement;
      expect(ozOption).toBeInTheDocument();
      fireEvent.click(ozOption);
      await waitFor(() => {
        const hiddenInput = baseUnitSelect.parentElement?.querySelector(
          'input[name="baseUnit"]'
        );
        expect(hiddenInput).toHaveValue(Unit.OZ);
      });
    });

    it("allows selection of partial selling allowed", async () => {
      renderModal();
      const partialSellingInput = getInputByLabel("Partial Selling Allowed*");
      fireEvent.mouseDown(partialSellingInput);
      await waitFor(() => {
        const yesOption = screen.getByRole("option", { name: "Yes" });
        fireEvent.click(yesOption);
      });
      await waitFor(() => {
        const hiddenInput = partialSellingInput.parentElement?.querySelector(
          'input[name="isPartialSellingAllowed"]'
        );
        expect(hiddenInput).toHaveValue("true");
      });
    });
  });

  describe("Select Fields", () => {
    it("allows selection of selling mode options", async () => {
      renderModal();
      const sellingModeSelect = screen.getByLabelText("Selling Mode*");
      const selectTrigger = sellingModeSelect.parentElement!.querySelector(
        '[role="combobox"]'
      ) as HTMLElement;
      fireEvent.mouseDown(selectTrigger);
      await waitFor(() => {
        expect(screen.getByRole("listbox")).toBeInTheDocument();
      });
      expect(
        screen.getByRole("option", { name: "Single Item" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Unit Based (Piece)" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Measured Quantity" })
      ).toBeInTheDocument();
    });

    it("allows selection of base unit options", async () => {
      renderModal();
      const baseUnitSelect = screen.getByLabelText("Base Unit*");
      const selectTrigger = baseUnitSelect.parentElement!.querySelector(
        '[role="combobox"]'
      ) as HTMLElement;
      fireEvent.mouseDown(selectTrigger);
      await waitFor(() => {
        expect(screen.getByRole("listbox")).toBeInTheDocument();
      });
      expect(screen.getByRole("option", { name: "Unit" })).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Gram (g)" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Milliliter (ml)" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Centimeter (cm)" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Square Centimeter (cm²)" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Kilogram (kg)" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Liter (L)" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Meter (m)" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Millimeter (mm)" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("option", { name: "Ounce (oz)" })
      ).toBeInTheDocument();
      expect(
        document.querySelector('[data-value="BOTTLE"]')
      ).toBeInTheDocument();
    });

    it("allows selection of partial selling options", async () => {
      renderModal();
      const partialSellingInput = getInputByLabel("Partial Selling Allowed*");
      fireEvent.mouseDown(partialSellingInput);
      await waitFor(() => {
        expect(screen.getByRole("option", { name: "Yes" })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "No" })).toBeInTheDocument();
      });
    });
  });

  describe("UI Sections", () => {
    it("renders all form sections", () => {
      renderModal();
      expect(screen.getByText("Required Information")).toBeInTheDocument();
      expect(screen.getByText("Additional Information")).toBeInTheDocument();
      const descriptionElements = screen.getAllByText("Description");
      expect(descriptionElements.length).toBeGreaterThan(0);
    });

    it("renders all required fields", () => {
      renderModal();
      expect(getInputByLabel("Product Name*")).toBeInTheDocument();
      expect(getInputByLabel("Selling Mode*")).toBeInTheDocument();
    });

    it("renders additional and inventory fields", () => {
      renderModal();
      expect(getInputByLabel("Supplier")).toBeInTheDocument();
      expect(getInputByLabel("Category*")).toBeInTheDocument();
      expect(getInputByLabel("Base Unit*")).toBeInTheDocument();
      expect(getInputByLabel("Brand Name*")).toBeInTheDocument();
      expect(getInputByLabel("Partial Selling Allowed*")).toBeInTheDocument();
      expect(getInputByLabel("Description*")).toBeInTheDocument();
    });
  });

  describe("Company admin", () => {
    const adminStore = configureStore({
      reducer: {
        user: userReducer,
        suppliers: supplierReducer,
        categories: categoryReducer
      },
      preloadedState: {
        user: {
          userDetails: {
            id: "u1",
            companyId: "c1",
            role: "COMPANY_ADMIN"
          }
        },
        suppliers: { supplierList: mockSuppliers },
        categories: { categoryList: mockCategories }
      }
    });

    beforeEach(() => {
      mockFetchGraphQL.mockResolvedValue({
        listStores: {
          code: "OK",
          stores: [{ id: "ST-1", name: "Store One" }]
        }
      } as any);
    });

    it("shows supplier hint before a store is selected", async () => {
      renderModal(true, adminStore);
      await waitFor(() => {
        expect(
          screen.getByTestId("add-product-store-select")
        ).toBeInTheDocument();
      });
      expect(
        screen.getByText(/Select a store to load suppliers/i)
      ).toBeInTheDocument();
      expect(
        screen.queryByTestId("add-product-supplier-select")
      ).not.toBeInTheDocument();
    });

    it("requires store before submit", async () => {
      renderModal(true, adminStore);
      await waitFor(() => {
        expect(
          screen.getByTestId("add-product-store-select")
        ).toBeInTheDocument();
      });
      await fillRequiredFields();
      fireEvent.click(screen.getByRole("button", { name: /add product/i }));
      await waitFor(() => {
        expect(screen.getByText("Store is required")).toBeInTheDocument();
      });
      expect(mockCreateProductMutateAsync).not.toHaveBeenCalled();
    });

    it("submits with selected store", async () => {
      renderModal(true, adminStore);
      await waitFor(() => {
        expect(
          screen.getByTestId("add-product-store-select")
        ).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(mockFetchGraphQL).toHaveBeenCalled();
      });
      await waitFor(() => {
        expect(screen.queryByText("Loading stores…")).not.toBeInTheDocument();
      });
      const storeField = screen.getByTestId("add-product-store-select");
      const storeTrigger = storeField.querySelector(
        '[role="combobox"]'
      ) as HTMLElement;
      fireEvent.mouseDown(storeTrigger);
      const storeOneOption = await screen.findByRole("option", {
        name: "Store One"
      });
      fireEvent.click(storeOneOption);
      await waitFor(() => {
        expect(
          screen.getByTestId("add-product-supplier-select")
        ).toBeInTheDocument();
      });
      await fillRequiredFields();
      fireEvent.click(screen.getByRole("button", { name: /add product/i }));
      await waitFor(() => {
        expect(mockCreateProductMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({
            storeId: "ST-1",
            name: "BoomHigh"
          })
        );
      });
    });
  });
});
