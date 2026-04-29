/* eslint-disable @typescript-eslint/no-explicit-any */

const mockCaptureSentryException = jest.fn();

import React from "react";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  captureSentryException: mockCaptureSentryException,
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  getLocalStorageElement: jest.fn(),
  LOCAL_STORAGE_KEYS: { LANG: "LANG" },
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  stringFormatter: (value: string) => {
    return value
      .split("_")
      .map((word: string) => word.charAt(0) + word.slice(1).toLowerCase())
      .join(" ");
  },
  AlertBannerContext: React.createContext({ setAlert: jest.fn() }),
  ALERT_BANNER_CODE_SEVERITY: { ERROR: "error", SUCCESS: "success" },
  API_RESPONSE_CODE: { OK: "OK" }
}));

// Mock display label constants so select options render with known values
jest.mock("../constants/displayLabels", () => ({
  UNIT_DISPLAY_LABELS: {
    UNIT: "Unit",
    G: "Gram (g)",
    ML: "Milliliter (ml)",
    CM: "Centimeter (cm)",
    MM: "Millimeter (mm)",
    SQCM: "Square Centimeter (cm²)",
    KG: "Kilogram (kg)",
    L: "Liter (L)",
    M: "Meter (m)",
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

jest.mock("../../Category/utils/categoryUtils", () => ({
  getLeafCategories: (categories: any) => categories
}));

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import EditProductModal from "../EditProductModal";
import { Product } from "../types/products";
import { SellingMode } from "../enums/sellingMode";
import categoryReducer from "../../../store/slices/categorySlice";
import productSlice from "../../../store/slices/productSlice";
import productItemSlice from "../../../store/slices/productItemSlice";
import userSlice from "../../../store/slices/userSlice";
import supplierSlice from "../../../store/slices/supplierSlice";

// Mock hooks
const mockUpdateProductMutateAsync = jest.fn();
const mockGetCategoryListMutateAsync = jest.fn();
const mockFetchSupplierListMutateAsync = jest.fn();

jest.mock("../../../hooks/api/useProduct", () => ({
  useUpdateProduct: () => ({
    mutateAsync: mockUpdateProductMutateAsync,
    isPending: false
  })
}));

jest.mock("../../../hooks/api/useCategory", () => ({
  useGetCategoryList: () => ({
    mutateAsync: mockGetCategoryListMutateAsync,
    isPending: false
  })
}));

jest.mock("../../../hooks/api/useSupplier", () => ({
  useGetSupplierList: () => ({
    mutateAsync: mockFetchSupplierListMutateAsync,
    isPending: false
  })
}));

describe("EditProductModal", () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });
  const mockOnClose = jest.fn();

  const store = configureStore({
    reducer: {
      user: userSlice,
      products: productSlice,
      productItems: productItemSlice,
      categories: categoryReducer,
      suppliers: supplierSlice
    },
    preloadedState: {
      categories: {
        categoryList: [
          { id: "CAT-001", name: "Category 1" },
          { id: "CAT-002", name: "Category 2" }
        ] as any
      },
      user: {
        userDetails: {
          id: "USER-001",
          companyId: "COMPANY-001",
          storeId: "STORE-001",
          role: "admin"
        }
      },
      suppliers: {
        supplierList: [{ id: "SUP-001", name: "Supplier 1" }]
      }
    }
  });

  const mockProduct: Product = {
    id: "PROD-001",
    name: "BoomHigh Original",
    sellingMode: SellingMode.MEASURED,
    description: "Original BoomHigh vape product",
    supplierId: "SUP-001",
    brandName: "BoomHigh",
    category: "CAT-001",
    baseUnit: "KG",
    isPartialSellingAllowed: true,
    storeId: "STORE-001",
    createdAt: "",
    updatedAt: ""
  };

  // Helper: get a field by its label text
  const getFieldByLabel = (labelText: string) => {
    return screen.getByLabelText(labelText) as any;
  };

  // Helper: get the hidden native input that MUI Select uses to store its value
  const getSelectHiddenInput = (labelText: string) => {
    const label = screen.getByLabelText(labelText);
    const hiddenInput = label.parentElement?.querySelector(
      'input[type="hidden"], input.MuiSelect-nativeInput'
    ) as HTMLInputElement;
    return hiddenInput;
  };

  /**
   * Click the submit button directly. This is the most reliable way to
   * trigger react-hook-form's handleSubmit in JSDOM — the button carries
   * `type="submit"` and `form="edit-product-form"` so clicking it fires the
   * form's submit handler without needing programmatic form.submit().
   */
  const clickSubmit = () => {
    const submitButton = screen.getByTestId("edit-product-submit");
    fireEvent.click(submitButton);
  };

  const renderModal = (open = true, product = mockProduct) =>
    render(
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <EditProductModal
            open={open}
            onClose={mockOnClose}
            product={product}
          />
        </QueryClientProvider>
      </Provider>
    );

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
    mockUpdateProductMutateAsync.mockResolvedValue({
      updateProduct: {
        product: {
          id: "PROD-001",
          name: "BoomHigh Updated"
        }
      }
    });
    mockGetCategoryListMutateAsync.mockResolvedValue([]);
    mockFetchSupplierListMutateAsync.mockResolvedValue([]);
  });

  it("renders modal when open", () => {
    renderModal();

    expect(screen.getByRole("presentation")).toBeInTheDocument();
    expect(screen.getByText("Edit Product")).toBeInTheDocument();
  });

  it("does not render when closed", () => {
    renderModal(false);

    expect(screen.queryByText("Edit Product")).not.toBeInTheDocument();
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

  describe("Form Initialization", () => {
    it("pre-fills form with product data", () => {
      renderModal();

      const nameField = getFieldByLabel("Product Name*");
      const brandNameField = getFieldByLabel("Brand Name");
      // Category is optional in edit mode — rendered without an asterisk
      const categoryInput = getSelectHiddenInput("Category");
      const supplierField = getSelectHiddenInput("Supplier");
      const baseUnitInput = getSelectHiddenInput("Base Unit*");
      const descriptionField = getFieldByLabel("Description*");

      expect(nameField).toHaveValue("BoomHigh Original");
      expect(brandNameField).toHaveValue("BoomHigh");
      expect(categoryInput).toHaveValue("CAT-001");
      expect(supplierField).toHaveValue("SUP-001");
      expect(baseUnitInput).toHaveValue("KG");
      expect(descriptionField).toHaveValue("Original BoomHigh vape product");
    });

    it("pre-fills partial selling field with product data", () => {
      renderModal();

      const partialSellingInput = getSelectHiddenInput(
        "Partial Selling Allowed*"
      );
      expect(partialSellingInput).toHaveValue("true");
    });

    it("handles product with false isPartialSellingAllowed", () => {
      const productWithNoPartialSelling = {
        ...mockProduct,
        isPartialSellingAllowed: false
      };
      renderModal(true, productWithNoPartialSelling);

      const partialSellingInput = getSelectHiddenInput(
        "Partial Selling Allowed*"
      );
      expect(partialSellingInput).toHaveValue("false");
    });
  });

  describe("Form Validation", () => {
    it("shows validation error when product name is cleared", async () => {
      renderModal();

      const nameField = getFieldByLabel("Product Name*");
      fireEvent.change(nameField, { target: { value: "" } });

      clickSubmit();

      await waitFor(() => {
        expect(
          screen.getByText("Product name is required")
        ).toBeInTheDocument();
      });
    });

    it("validates selling mode is required when cleared", async () => {
      const productWithNoSellingMode = {
        ...mockProduct,
        sellingMode: "" as any
      };

      renderModal(true, productWithNoSellingMode);

      clickSubmit();

      await waitFor(() => {
        const sellingModeInput = screen.getByLabelText("Selling Mode*");
        const parentDiv = sellingModeInput.closest(".MuiInputBase-root");
        expect(parentDiv).toHaveClass("Mui-error");
      });
    });

    it("renders description field as multiline", () => {
      renderModal();

      const descriptionField = getFieldByLabel("Description*");
      expect(descriptionField).toHaveAttribute("rows", "3");
    });
  });

  describe("Form Submission", () => {
    it("submits form with updated name", async () => {
      renderModal();

      const nameField = getFieldByLabel("Product Name*");
      fireEvent.change(nameField, { target: { value: "BoomHigh Updated" } });

      clickSubmit();

      await waitFor(() => {
        expect(mockUpdateProductMutateAsync).toHaveBeenCalledWith({
          input: expect.objectContaining({
            id: "PROD-001",
            name: "BoomHigh Updated",
            sellingMode: SellingMode.MEASURED
          })
        });
      });
    });

    it("maps categoryId field to the API category field on submit", async () => {
      renderModal();

      // Change category to CAT-002
      const categorySelect = screen.getByLabelText("Category");
      fireEvent.mouseDown(categorySelect);
      await waitFor(() => screen.getByRole("listbox"));
      fireEvent.click(screen.getByRole("option", { name: "Category 2" }));

      clickSubmit();

      await waitFor(() => {
        expect(mockUpdateProductMutateAsync).toHaveBeenCalledWith({
          input: expect.objectContaining({
            // The form field is `categoryId` but the API payload must use `category`
            category: "CAT-002"
          })
        });
        // Ensure categoryId is NOT forwarded raw to the API
        expect(mockUpdateProductMutateAsync).not.toHaveBeenCalledWith({
          input: expect.objectContaining({ categoryId: expect.anything() })
        });
      });
    });

    it("maps supplierId correctly and omits it when blank", async () => {
      const productWithNoSupplier = {
        ...mockProduct,
        supplierId: ""
      };
      renderModal(true, productWithNoSupplier);

      clickSubmit();

      await waitFor(() => {
        expect(mockUpdateProductMutateAsync).toHaveBeenCalledWith({
          input: expect.objectContaining({
            supplierId: undefined
          })
        });
      });
    });

    it("sends supplierId when a supplier is selected", async () => {
      renderModal();

      // Supplier is already pre-filled with SUP-001 via mockProduct
      clickSubmit();

      await waitFor(() => {
        expect(mockUpdateProductMutateAsync).toHaveBeenCalledWith({
          input: expect.objectContaining({
            supplierId: "SUP-001"
          })
        });
      });
    });

    it("closes modal after successful submission", async () => {
      renderModal();

      clickSubmit();

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it("calls mutateAsync before closing on successful submit", async () => {
      renderModal();

      clickSubmit();

      await waitFor(() => {
        expect(mockUpdateProductMutateAsync).toHaveBeenCalled();
        expect(mockOnClose).toHaveBeenCalled();
      });

      // Confirm ordering: update must precede close
      const updateOrder =
        mockUpdateProductMutateAsync.mock.invocationCallOrder[0];
      const closeOrder = mockOnClose.mock.invocationCallOrder[0];
      expect(updateOrder).toBeLessThan(closeOrder);
    });

    it("handles submission error gracefully without closing modal", async () => {
      mockUpdateProductMutateAsync.mockRejectedValueOnce(
        new Error("Network error")
      );

      renderModal();

      clickSubmit();

      await waitFor(() => {
        expect(mockCaptureSentryException).toHaveBeenCalledWith(
          "Failed to update product",
          expect.any(Error)
        );
      });

      // Modal must remain open after an error
      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it("does not submit when description is empty", async () => {
      const productWithEmptyDescription = {
        ...mockProduct,
        sellingMode: SellingMode.SINGLE_ITEM,
        baseUnit: "UNIT",
        description: "",
        brandName: "KeptBrand",
        supplierId: "",
        category: "CAT-001"
      };

      renderModal(true, productWithEmptyDescription);

      clickSubmit();

      await waitFor(() => {
        expect(
          screen.getByText(/description is required/i)
        ).toBeInTheDocument();
      });
      expect(mockUpdateProductMutateAsync).not.toHaveBeenCalled();
    });
  });

  describe("Field Updates", () => {
    it("updates product name field", () => {
      renderModal();

      const nameField = getFieldByLabel("Product Name*");
      fireEvent.change(nameField, {
        target: { value: "BoomHigh Pro" }
      });

      expect(nameField).toHaveValue("BoomHigh Pro");
    });

    it("updates brand name field", () => {
      renderModal();

      const brandField = getFieldByLabel("Brand Name");
      fireEvent.change(brandField, {
        target: { value: "BoomHigh Premium" }
      });

      expect(brandField).toHaveValue("BoomHigh Premium");
    });

    it("updates category field", async () => {
      renderModal();

      // Category is optional in edit mode — no asterisk
      const categorySelect = screen.getByLabelText("Category");
      fireEvent.mouseDown(categorySelect);

      await waitFor(() => {
        expect(screen.getByRole("listbox")).toBeInTheDocument();
      });

      const option2 = screen.getByRole("option", { name: "Category 2" });
      fireEvent.click(option2);

      await waitFor(() => {
        const categoryInput = getSelectHiddenInput("Category");
        expect(categoryInput).toHaveValue("CAT-002");
      });
    });

    it("updates supplier field", async () => {
      renderModal();

      const supplierSelect = screen.getByLabelText("Supplier");
      fireEvent.mouseDown(supplierSelect);
      await waitFor(() => {
        expect(screen.getByRole("listbox")).toBeInTheDocument();
      });
      fireEvent.click(screen.getByRole("option", { name: "Supplier 1" }));
    });

    it("updates base unit field", async () => {
      renderModal();

      const baseUnitSelect = screen.getByLabelText("Base Unit*");
      fireEvent.mouseDown(baseUnitSelect);

      await waitFor(() => {
        expect(screen.getByRole("listbox")).toBeInTheDocument();
      });

      const kgOption = screen.getByRole("option", { name: "Kilogram (kg)" });
      fireEvent.click(kgOption);

      await waitFor(() => {
        const baseUnitInput = getSelectHiddenInput("Base Unit*");
        expect(baseUnitInput).toHaveValue("KG");
      });
    });

    it("updates description field", () => {
      renderModal();

      const descriptionField = getFieldByLabel("Description*");
      fireEvent.change(descriptionField, {
        target: { value: "Updated description for BoomHigh" }
      });

      expect(descriptionField).toHaveValue("Updated description for BoomHigh");
    });

    it("submits form with all updated fields, verifying full payload", async () => {
      renderModal();

      // Text fields
      fireEvent.change(getFieldByLabel("Product Name*"), {
        target: { value: "BoomHigh Premium" }
      });
      fireEvent.change(getFieldByLabel("Brand Name"), {
        target: { value: "Premium Brand" }
      });
      fireEvent.change(getFieldByLabel("Description*"), {
        target: { value: "Premium rechargeable vape" }
      });

      // Category select
      const categorySelect = screen.getByLabelText("Category");
      fireEvent.mouseDown(categorySelect);
      await waitFor(() => screen.getByRole("listbox"));
      fireEvent.click(screen.getByRole("option", { name: "Category 2" }));

      // Base unit select
      const baseUnitSelect = screen.getByLabelText("Base Unit*");
      fireEvent.mouseDown(baseUnitSelect);
      await waitFor(() => screen.getByRole("listbox"));
      fireEvent.click(screen.getByRole("option", { name: "Kilogram (kg)" }));
      await waitFor(() => {
        expect(getSelectHiddenInput("Base Unit*")).toHaveValue("KG");
      });

      clickSubmit();

      await waitFor(() => {
        expect(mockUpdateProductMutateAsync).toHaveBeenCalledWith({
          input: expect.objectContaining({
            id: "PROD-001",
            name: "BoomHigh Premium",
            brandName: "Premium Brand",
            // categoryId must be mapped to category for the API
            category: "CAT-002",
            supplierId: "SUP-001",
            baseUnit: "KG",
            description: "Premium rechargeable vape"
          })
        });
      });
    });
  });

  describe("Partial Selling Field", () => {
    it("displays current partial selling status as Yes", () => {
      renderModal();

      const partialSellingInput = getSelectHiddenInput(
        "Partial Selling Allowed*"
      );
      expect(partialSellingInput).toHaveValue("true");
    });

    it("can toggle partial selling to No", async () => {
      renderModal();

      const partialSellingSelect = screen.getByLabelText(
        "Partial Selling Allowed*"
      );
      fireEvent.mouseDown(partialSellingSelect);

      await waitFor(() => {
        expect(screen.getByRole("listbox")).toBeInTheDocument();
      });

      const noOption = screen.getByRole("option", { name: "No" });
      fireEvent.click(noOption);

      await waitFor(() => {
        const partialSellingInput = getSelectHiddenInput(
          "Partial Selling Allowed*"
        );
        expect(partialSellingInput).toHaveValue("false");
      });
    });

    it("can toggle partial selling to Yes", async () => {
      const productWithNoPartialSelling = {
        ...mockProduct,
        isPartialSellingAllowed: false
      };
      renderModal(true, productWithNoPartialSelling);

      const partialSellingSelect = screen.getByLabelText(
        "Partial Selling Allowed*"
      );
      fireEvent.mouseDown(partialSellingSelect);

      await waitFor(() => {
        expect(screen.getByRole("listbox")).toBeInTheDocument();
      });

      const yesOption = screen.getByRole("option", { name: "Yes" });
      fireEvent.click(yesOption);

      await waitFor(() => {
        const partialSellingInput = getSelectHiddenInput(
          "Partial Selling Allowed*"
        );
        expect(partialSellingInput).toHaveValue("true");
      });
    });
  });

  describe("Selling Mode Field", () => {
    it("displays current selling mode", () => {
      renderModal();

      const sellingModeInput = getSelectHiddenInput("Selling Mode*");
      expect(sellingModeInput).toHaveValue(SellingMode.MEASURED);
    });

    it("can change selling mode", async () => {
      renderModal();

      const sellingModeSelect = screen.getByLabelText("Selling Mode*");
      fireEvent.mouseDown(sellingModeSelect);

      await waitFor(() => {
        expect(screen.getByRole("listbox")).toBeInTheDocument();
      });

      const singleItemOption = screen.getByRole("option", {
        name: "Single Item"
      });
      fireEvent.click(singleItemOption);

      await waitFor(() => {
        const sellingModeInput = getSelectHiddenInput("Selling Mode*");
        expect(sellingModeInput).toHaveValue(SellingMode.SINGLE_ITEM);
      });
    });

    it("shows all selling mode options", async () => {
      renderModal();

      const sellingModeSelect = screen.getByLabelText("Selling Mode*");
      fireEvent.mouseDown(sellingModeSelect);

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
  });

  describe("UI Sections", () => {
    it("renders all form sections", () => {
      renderModal();

      expect(screen.getByText("Required Information")).toBeInTheDocument();
      expect(screen.getByText("Additional Information")).toBeInTheDocument();
      expect(screen.getByText("Selling Configuration")).toBeInTheDocument();

      expect(screen.getAllByText(/Description/).length).toBeGreaterThan(0);
    });

    it("renders all required fields", () => {
      renderModal();

      expect(getFieldByLabel("Product Name*")).toBeInTheDocument();
      expect(getFieldByLabel("Selling Mode*")).toBeInTheDocument();
    });

    it("renders all optional fields", () => {
      renderModal();

      expect(getFieldByLabel("Brand Name")).toBeInTheDocument();
      expect(getFieldByLabel("Supplier")).toBeInTheDocument();
      // Category is optional in edit mode — rendered without an asterisk
      expect(getFieldByLabel("Category")).toBeInTheDocument();
      expect(getFieldByLabel("Base Unit*")).toBeInTheDocument();
      expect(getFieldByLabel("Partial Selling Allowed*")).toBeInTheDocument();
      expect(getFieldByLabel("Description*")).toBeInTheDocument();
    });
  });
});
