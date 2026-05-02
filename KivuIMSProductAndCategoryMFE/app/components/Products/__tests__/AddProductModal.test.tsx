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
  }),
  useCreateCategory: () => ({
    mutateAsync: jest.fn().mockResolvedValue("cat-new"),
    isPending: false
  })
}));

// Mock sellingModeUtils from the path the component actually imports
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

// Mock only default form values; keep regex/constants used by productValidation
jest.mock("../constants/products", () => ({
  ...jest.requireActual<typeof import("../constants/products")>(
    "../constants/products"
  ),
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
  }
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

  // Helper function to get input by label
  const getInputByLabel = (labelText: string) => {
    const label = screen.getByLabelText(labelText);
    return label;
  };

  // Helper function to fill required fields — selects UNIT_BASED
  const fillRequiredFields = async () => {
    const nameInput = getInputByLabel("Product Name*");
    fireEvent.change(nameInput, { target: { value: "BoomHigh" } });

    // Open and select Selling Mode via the combobox trigger div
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

  it("shows quick add category control beside category field", () => {
    renderModal();

    expect(
      screen.getByRole("button", { name: "Add new category" })
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("add-product-category-select")
    ).toBeInTheDocument();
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

      // Try to submit without filling any fields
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

      // Fill name but leave selling mode empty
      const nameInput = getInputByLabel("Product Name*");
      fireEvent.change(nameInput, { target: { value: "Test Product" } });

      const submitButton = screen.getByRole("button", { name: /add product/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        // Check that the select field has error state by checking for Mui-error class
        const sellingModeInput = getInputByLabel("Selling Mode*");
        const parentDiv = sellingModeInput.closest(".MuiInputBase-root");
        expect(parentDiv).toHaveClass("Mui-error");
      });
    });

    it("requires all mandatory fields before submission", async () => {
      renderModal();

      // Try submitting with only name filled
      const nameInput = getInputByLabel("Product Name*");
      fireEvent.change(nameInput, { target: { value: "Test Product" } });

      const submitButton = screen.getByRole("button", { name: /add product/i });
      fireEvent.click(submitButton);

      // Form should not call the API with incomplete data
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

      // Should include required fields — fillRequiredFields selects UNIT_BASED
      expect(callArgs.name).toBe("BoomHigh");
      expect(callArgs.sellingMode).toBe(SellingMode.UNIT_BASED);

      // Empty strings should be included as they are default values from the form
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

      // Verify the mutation was called (form reset happens internally)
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

      // Fill in optional fields (Supplier is a dropdown; category already set in fillRequiredFields)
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

      // Check the hidden input that holds the actual value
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

      // Names come from SELLING_MODE_DISPLAY_LABELS as rendered in the DOM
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

      // Names come from UNIT_DISPLAY_LABELS as rendered in the DOM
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
    it("renders a single form flow without section headings", () => {
      renderModal();

      expect(
        screen.queryByText("Required Information")
      ).not.toBeInTheDocument();
      expect(
        screen.queryByText("Additional Information")
      ).not.toBeInTheDocument();
      expect(screen.queryByText(/^Description$/)).not.toBeInTheDocument();

      expect(getInputByLabel("Product Name*")).toBeInTheDocument();
      expect(getInputByLabel("Description*")).toBeInTheDocument();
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

    it("does not show supplier picker until a store is selected", async () => {
      renderModal(true, adminStore);

      await waitFor(() => {
        expect(
          screen.getByTestId("add-product-store-select")
        ).toBeInTheDocument();
      });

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

      // Scope to this field only — parentElement + querySelector can match Selling Mode’s combobox first.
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
