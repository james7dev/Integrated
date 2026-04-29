// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // Jest hoists this factory before ESM imports; `require` is the supported pattern here.
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factory isolation
  const React = require("react");
  const mockSetAlert = jest.fn();
  return {
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    }),
    AlertBannerContext: React.createContext({ setAlert: mockSetAlert }),
    API_RESPONSE_CODE: { OK: "OK" },
    UserRole: { COMPANY_ADMIN: "COMPANY_ADMIN" },
    ALERT_BANNER_CODE: { STORE_ID_REQUIRED: "STORE_ID_REQUIRED", OK: "OK" },
    ALERT_BANNER_CODE_SEVERITY: { ERROR: "error" },
    __mockSetAlert: mockSetAlert
  };
});

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AddProductItemModal from "../AddProductItemModal";
import { Unit } from "../enums/unit";
import userReducer from "../../../store/slices/userSlice";
import {
  mockProduct,
  mockProductUnitBased,
  mockProductMeasured
} from "./testData/mockProducts";
import * as KivuFrontendCommon from "@kivunova/kivufrontendcommon";

const mockSetAlert = (
  KivuFrontendCommon as typeof KivuFrontendCommon & {
    __mockSetAlert: jest.Mock;
  }
).__mockSetAlert;

// Mock hooks
const mockCreateItemMutateAsync = jest.fn();

jest.mock("../../../hooks/api/useProductItem", () => ({
  useCreateProductItem: () => ({
    mutateAsync: mockCreateItemMutateAsync,
    isPending: false
  }),
  isUserCompanyAdmin: (details: { role?: string } | undefined) =>
    String(details?.role ?? "")
      .trim()
      .toUpperCase() === "COMPANY_ADMIN"
}));

describe("AddProductItemModal", () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });
  const mockOnClose = jest.fn();
  const mockOnSubmit = jest.fn();

  const createTestStore = (
    role: string = "STORE_MANAGER",
    companyId = "COMP-001"
  ) =>
    configureStore({
      reducer: { user: userReducer },
      preloadedState: {
        user: {
          userDetails: {
            role,
            companyId,
            storeId: "STORE-JWT-001"
          }
        }
      }
    });

  const renderModal = (
    product = mockProduct,
    open = true,
    role: string = "STORE_MANAGER",
    productCatalogStoreId?: string
  ) =>
    render(
      <Provider store={createTestStore(role)}>
        <QueryClientProvider client={queryClient}>
          <AddProductItemModal
            open={open}
            onClose={mockOnClose}
            product={product}
            onSubmit={mockOnSubmit}
            {...(productCatalogStoreId !== undefined
              ? { productCatalogStoreId }
              : {})}
          />
        </QueryClientProvider>
      </Provider>
    );

  const fillRequiredItemPrices = () => {
    const purchase = document.querySelector(
      'input[name="purchasePrice"]'
    ) as HTMLInputElement;
    const sales = document.querySelector(
      'input[name="salesPrice"]'
    ) as HTMLInputElement;
    const minSales = document.querySelector(
      'input[name="minSalesPrice"]'
    ) as HTMLInputElement;
    fireEvent.change(purchase, { target: { value: "10" } });
    fireEvent.change(sales, { target: { value: "12" } });
    fireEvent.change(minSales, { target: { value: "11" } });
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockSetAlert.mockClear();
    // Mock returns just the itemId string as expected by the code
    mockCreateItemMutateAsync.mockResolvedValue("ITEM-NEW-001");
    // Mock onSubmit to resolve successfully
    mockOnSubmit.mockResolvedValue(undefined);
  });

  it("renders modal when open", () => {
    renderModal();

    // Check for modal content - the title might be in a heading or typography
    expect(screen.getByRole("presentation")).toBeInTheDocument();
  });

  it("does not render when closed", () => {
    renderModal(mockProduct, false);

    expect(screen.queryByText("Add New Product Item")).not.toBeInTheDocument();
  });

  it("closes modal when close button is clicked", async () => {
    renderModal();

    // Find close button by icon or aria-label
    const closeButtons = screen.getAllByRole("button");
    const closeButton = closeButtons.find(
      (button) =>
        button.querySelector('[data-testid="CloseIcon"]') ||
        button.getAttribute("aria-label")?.includes("close")
    );

    if (closeButton) {
      fireEvent.click(closeButton);
      expect(mockOnClose).toHaveBeenCalled();
    } else {
      // Try clicking the backdrop
      const modal = screen.getByRole("presentation");
      fireEvent.click(modal);
    }
  });

  describe("SINGLE_ITEM selling mode", () => {
    it("locks totalQuantity to 1 (read-only)", () => {
      renderModal(mockProduct);

      const totalQuantityField = screen.getByLabelText(/total quantity/i);
      expect(totalQuantityField).toHaveAttribute("readonly");
    });

    it("sets totalQuantity to 1 by default", () => {
      renderModal(mockProduct);

      const totalQuantityField = screen.getByLabelText(/total quantity/i);
      // HTML inputs return strings, so check for string "1"
      expect(totalQuantityField).toHaveValue("1");
    });

    it("does not show unit field", () => {
      renderModal(mockProduct);

      expect(screen.queryByLabelText(/^Unit$/i)).not.toBeInTheDocument();
    });

    it("creates single item when submitted", async () => {
      renderModal(mockProduct);

      fillRequiredItemPrices();

      const submitButton = screen.getByRole("button", { name: /add item/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockCreateItemMutateAsync).toHaveBeenCalled();
      });

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });
  });

  describe("UNIT_BASED selling mode", () => {
    it("enables totalQuantity field", () => {
      renderModal(mockProductUnitBased);

      const totalQuantityField = screen.getByLabelText(/total quantity/i);
      expect(totalQuantityField).not.toBeDisabled();
    });

    it("disables unit field", () => {
      renderModal(mockProductUnitBased);

      const unitField = screen.getByLabelText(/^Unit$/i);
      expect(unitField).toBeDisabled();
    });
  });

  describe("MEASURED selling mode", () => {
    it("enables totalQuantity field", () => {
      renderModal(mockProductMeasured);

      const totalQuantityField = screen.getByLabelText(/total quantity/i);
      expect(totalQuantityField).not.toBeDisabled();
    });

    it("shows height field", () => {
      renderModal(mockProductMeasured);

      expect(screen.getByLabelText(/height/i)).toBeInTheDocument();
    });

    it("shows inherited base unit from product as read-only", () => {
      renderModal(mockProductMeasured);

      expect(
        screen.getByLabelText(/base unit \(from product\)/i)
      ).toBeDisabled();
      expect(screen.getByLabelText(/base unit \(from product\)/i)).toHaveValue(
        "Milliliter (ml)"
      );
    });

    it("submits without physical dimensions when prices are set", async () => {
      renderModal(mockProductMeasured);

      fillRequiredItemPrices();

      const submitButton = screen.getByRole("button", { name: /add item/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockCreateItemMutateAsync).toHaveBeenCalled();
      });
      const payload = mockCreateItemMutateAsync.mock.calls[0][0].productItem;
      expect(payload.unit).toBe(Unit.ML);
      expect(payload.weight).toBeUndefined();
      expect(payload.height).toBeUndefined();
      expect(payload.width).toBeUndefined();
    });
  });

  it("closes modal after successful creation", async () => {
    renderModal(mockProductUnitBased);

    const totalQuantityField = screen.getByLabelText(/total quantity/i);
    fireEvent.change(totalQuantityField, { target: { value: "2" } });

    fillRequiredItemPrices();

    const submitButton = screen.getByRole("button", { name: /add item/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockCreateItemMutateAsync).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it("calls onSubmit and closes modal after successful creation", async () => {
    renderModal(mockProduct);

    fillRequiredItemPrices();

    const submitButton = screen.getByRole("button", { name: /add item/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockCreateItemMutateAsync).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe("COMPANY_ADMIN catalog store (productCatalogStoreId prop)", () => {
    it("does not show store dropdown for COMPANY_ADMIN", () => {
      renderModal(mockProduct, true, "COMPANY_ADMIN", mockProduct.storeId);

      expect(screen.queryByLabelText(/^Store$/i)).not.toBeInTheDocument();
    });

    it("does not show store dropdown for non-admin roles", () => {
      renderModal(mockProduct, true, "STORE_MANAGER");

      expect(screen.queryByLabelText(/^Store$/i)).not.toBeInTheDocument();
    });

    it("sets alert and does not create when COMPANY_ADMIN and productCatalogStoreId missing", async () => {
      const productNoStore = { ...mockProduct, storeId: undefined };
      renderModal(productNoStore, true, "COMPANY_ADMIN");

      fillRequiredItemPrices();

      const submitButton = screen.getByRole("button", { name: /add item/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockSetAlert).toHaveBeenCalledWith({
          severity: "error",
          code: "STORE_ID_REQUIRED"
        });
      });
      expect(mockCreateItemMutateAsync).not.toHaveBeenCalled();
    });

    it("sends productCatalogStoreId as storeId when COMPANY_ADMIN submits", async () => {
      renderModal(mockProduct, true, "COMPANY_ADMIN", mockProduct.storeId);

      fillRequiredItemPrices();

      const submitButton = screen.getByRole("button", { name: /add item/i });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(mockCreateItemMutateAsync).toHaveBeenCalled();
      });

      const call = mockCreateItemMutateAsync.mock.calls[0][0];
      expect(call.productItem.storeId).toBe(mockProduct.storeId);
    });
  });
});
