// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  return {
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    }),
    captureSentryException: jest.fn()
  };
});

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import EditProductItemModal from "../EditProductItemModal";
import { ProductItem } from "../types/products";
import { ProductItemStatus } from "../enums/productItems";

// ---------------------------------------------------------------------------
// Mock data
// ---------------------------------------------------------------------------

const mockItemBase: ProductItem = {
  id: "ITEM-001",
  productId: "PROD-001",
  totalQuantity: 10,
  remainingQuantity: 8,
  state: ProductItemStatus.IN_STOCK,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  lastUpdatedBy: "user-1",
  storeId: "STORE-001",
  purchasePrice: 1000,
  salesPrice: 1500,
  price: 1500,
  minSalesPrice: 1200,
  variationName: "500ml bottle",
  lotNumber: "LOT-2024-001",
  weight: 0.5,
  height: 20,
  width: 10,
  thickness: 2,
  color: "Red",
  material: "Plastic",
  packagingType: "Box",
  packSize: "12-pack"
};

/** Item with no optional fields — tests undefined/null handling */
const mockItemMinimal: ProductItem = {
  id: "ITEM-002",
  productId: "PROD-002",
  totalQuantity: 1,
  remainingQuantity: 1,
  state: ProductItemStatus.IN_STOCK,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-02T00:00:00Z",
  lastUpdatedBy: "user-1",
  storeId: "STORE-001",
  purchasePrice: undefined,
  salesPrice: undefined,
  price: undefined,
  minSalesPrice: undefined,
  variationName: undefined,
  lotNumber: undefined
};

/** Item with a recognised baseUnit so placeholder helpers exercise the unit path */
const mockItemWithUnit: ProductItem = {
  ...mockItemBase,
  id: "ITEM-003"
};

// ---------------------------------------------------------------------------
// Mock hooks
// ---------------------------------------------------------------------------

const mockUpdateItemMutateAsync = jest.fn();

jest.mock("../../../hooks/api/useProductItem", () => ({
  useUpdateProductItem: () => ({
    mutateAsync: mockUpdateItemMutateAsync,
    isPending: false
  })
}));

jest.mock("../utils/productItemUtils", () => ({
  unitFromItemBase: (item: ProductItem) => (item.packSize ? "KG" : undefined),
  buildDefaultValues: (src: ProductItem) => ({
    variationName: src.variationName?.trim() ?? "",
    lotNumber: src.lotNumber?.trim() ?? "",
    purchasePrice: src.purchasePrice != null ? src.purchasePrice : undefined,
    salesPrice:
      (src.salesPrice ?? src.price) != null
        ? (src.salesPrice ?? src.price)
        : undefined,
    minSalesPrice: src.minSalesPrice != null ? src.minSalesPrice : undefined,
    weight: src.weight != null ? src.weight : undefined,
    height: src.height != null ? src.height : undefined,
    width: src.width != null ? src.width : undefined,
    thickness: src.thickness != null ? src.thickness : undefined,
    color: src.color?.trim() ?? "",
    material: src.material?.trim() ?? "",
    packagingType: src.packagingType?.trim() ?? "",
    packSize: src.packSize?.trim() ?? ""
  })
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false }
  }
});

const renderModal = (
  item: ProductItem = mockItemBase,
  open = true,
  onClose = jest.fn(),
  onSaved = jest.fn()
) =>
  render(
    <QueryClientProvider client={queryClient}>
      <EditProductItemModal
        open={open}
        onClose={onClose}
        item={item}
        onSaved={onSaved}
      />
    </QueryClientProvider>
  );

/** Fill all three required price fields */
const fillPrices = (purchase = "1000", sales = "1500", minSales = "1200") => {
  fireEvent.change(
    document.querySelector('input[name="purchasePrice"]') as HTMLInputElement,
    { target: { value: purchase } }
  );
  fireEvent.change(
    document.querySelector('input[name="salesPrice"]') as HTMLInputElement,
    { target: { value: sales } }
  );
  fireEvent.change(
    document.querySelector('input[name="minSalesPrice"]') as HTMLInputElement,
    { target: { value: minSales } }
  );
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("EditProductItemModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUpdateItemMutateAsync.mockResolvedValue("ITEM-001");
  });

  // ── Visibility ─────────────────────────────────────────────────────────────

  describe("visibility", () => {
    it("renders modal when open=true", () => {
      renderModal();
      expect(screen.getByRole("presentation")).toBeInTheDocument();
    });

    it("does not render content when open=false", () => {
      renderModal(mockItemBase, false);
      expect(screen.queryByText("Edit Product Item")).not.toBeInTheDocument();
    });
  });

  // ── Pre-population ─────────────────────────────────────────────────────────

  describe("pre-population from item prop", () => {
    it("pre-fills variationName", () => {
      renderModal();
      expect(screen.getByDisplayValue("500ml bottle")).toBeInTheDocument();
    });

    it("pre-fills lotNumber", () => {
      renderModal();
      expect(screen.getByDisplayValue("LOT-2024-001")).toBeInTheDocument();
    });

    it("pre-fills purchasePrice", () => {
      renderModal();
      const input = document.querySelector(
        'input[name="purchasePrice"]'
      ) as HTMLInputElement;
      expect(input.value).toBe("1000");
    });

    it("pre-fills salesPrice", () => {
      renderModal();
      const input = document.querySelector(
        'input[name="salesPrice"]'
      ) as HTMLInputElement;
      expect(input.value).toBe("1500");
    });

    it("pre-fills minSalesPrice", () => {
      renderModal();
      const input = document.querySelector(
        'input[name="minSalesPrice"]'
      ) as HTMLInputElement;
      expect(input.value).toBe("1200");
    });

    it("pre-fills physical attributes", () => {
      renderModal();
      expect(screen.getByDisplayValue("Red")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Plastic")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Box")).toBeInTheDocument();
      expect(screen.getByDisplayValue("12-pack")).toBeInTheDocument();
    });

    it("handles item with no optional fields gracefully — inputs are empty strings", () => {
      renderModal(mockItemMinimal);
      const variation = document.querySelector(
        'input[name="variationName"]'
      ) as HTMLInputElement;
      expect(variation.value).toBe("");
    });

    it("falls back to price when salesPrice is undefined", () => {
      const item: ProductItem = {
        ...mockItemBase,
        salesPrice: undefined,
        price: 999
      };
      renderModal(item);
      const input = document.querySelector(
        'input[name="salesPrice"]'
      ) as HTMLInputElement;
      expect(input.value).toBe("999");
    });
  });

  // ── Form fields rendered ───────────────────────────────────────────────────

  describe("form fields", () => {
    it("renders all identifier fields", () => {
      renderModal();
      expect(screen.getByLabelText(/variation name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/lot number/i)).toBeInTheDocument();
    });

    it("renders all pricing fields", () => {
      renderModal();
      expect(screen.getByLabelText(/purchase price/i)).toBeInTheDocument();
      expect(
        // Removed trailing $ anchor: matches "Sales Price*" and "Sales Price* (per KG)"
        // without accidentally matching "Min Sales Price*"
        screen.getByLabelText(/^sales price\*/i)
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/min sales price/i)).toBeInTheDocument();
    });

    it("renders all physical specification fields", () => {
      renderModal();
      expect(screen.getByLabelText(/^weight$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^height$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^width$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^thickness$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^color$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^material$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^packaging type$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^pack size$/i)).toBeInTheDocument();
    });

    it("renders Cancel and Save buttons", () => {
      renderModal();
      expect(
        screen.getByRole("button", { name: /cancel/i })
      ).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /save/i })).toBeInTheDocument();
    });
  });

  // ── Reset on re-open ───────────────────────────────────────────────────────

  describe("reset on re-open", () => {
    it("resets form to new item values when item prop changes and modal re-opens", async () => {
      const { rerender } = renderModal();

      // Change the variationName input
      fireEvent.change(
        document.querySelector(
          'input[name="variationName"]'
        ) as HTMLInputElement,
        { target: { value: "modified value" } }
      );

      const updatedItem: ProductItem = {
        ...mockItemBase,
        variationName: "New Variation"
      };

      rerender(
        <QueryClientProvider client={queryClient}>
          <EditProductItemModal
            open={true}
            onClose={jest.fn()}
            item={updatedItem}
            onSaved={jest.fn()}
          />
        </QueryClientProvider>
      );

      await waitFor(() => {
        const input = document.querySelector(
          'input[name="variationName"]'
        ) as HTMLInputElement;
        expect(input.value).toBe("New Variation");
      });
    });
  });

  // ── Cancel / close ─────────────────────────────────────────────────────────

  describe("Cancel button", () => {
    it("calls onClose when Cancel is clicked", () => {
      const onClose = jest.fn();
      renderModal(mockItemBase, true, onClose);
      fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("does not call mutateAsync when Cancel is clicked", () => {
      renderModal();
      fireEvent.click(screen.getByRole("button", { name: /cancel/i }));
      expect(mockUpdateItemMutateAsync).not.toHaveBeenCalled();
    });
  });

  // ── Successful submit ──────────────────────────────────────────────────────

  describe("successful submit", () => {
    it("calls updateProductItem.mutateAsync with merged item data", async () => {
      const onClose = jest.fn();
      const onSaved = jest.fn();
      renderModal(mockItemBase, true, onClose, onSaved);

      fireEvent.change(
        document.querySelector(
          'input[name="variationName"]'
        ) as HTMLInputElement,
        { target: { value: "Updated Bottle" } }
      );
      fillPrices("900", "1400", "1100");

      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(mockUpdateItemMutateAsync).toHaveBeenCalledTimes(1);
      });

      const payload = mockUpdateItemMutateAsync.mock.calls[0][0].productItem;
      expect(payload.id).toBe("ITEM-001");
      expect(payload.variationName).toBe("Updated Bottle");
      expect(payload.purchasePrice).toBe(900);
      expect(payload.salesPrice).toBe(1400);
      expect(payload.minSalesPrice).toBe(1100);
      // price mirrors salesPrice
      expect(payload.price).toBe(1400);
    });

    it("calls onSaved after a successful update", async () => {
      const onSaved = jest.fn();
      renderModal(mockItemBase, true, jest.fn(), onSaved);
      fillPrices();

      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(onSaved).toHaveBeenCalledTimes(1);
      });
    });

    it("calls onClose after a successful update", async () => {
      const onClose = jest.fn();
      renderModal(mockItemBase, true, onClose);
      fillPrices();

      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(onClose).toHaveBeenCalledTimes(1);
      });
    });

    it("trims whitespace from string fields before submitting", async () => {
      renderModal();

      fireEvent.change(
        document.querySelector(
          'input[name="variationName"]'
        ) as HTMLInputElement,
        { target: { value: "  Trimmed Name  " } }
      );
      fillPrices();

      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(mockUpdateItemMutateAsync).toHaveBeenCalled();
      });

      const payload = mockUpdateItemMutateAsync.mock.calls[0][0].productItem;
      expect(payload.variationName).toBe("Trimmed Name");
    });

    it("preserves optional physical dimensions when provided", async () => {
      renderModal();
      fillPrices();

      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(mockUpdateItemMutateAsync).toHaveBeenCalled();
      });

      const payload = mockUpdateItemMutateAsync.mock.calls[0][0].productItem;
      expect(payload.weight).toBe(0.5);
      expect(payload.height).toBe(20);
      expect(payload.width).toBe(10);
      expect(payload.thickness).toBe(2);
    });
  });

  // ── Failed submit ──────────────────────────────────────────────────────────

  describe("failed submit", () => {
    it("does not call onSaved or onClose when mutateAsync returns falsy", async () => {
      mockUpdateItemMutateAsync.mockResolvedValue(null);
      const onClose = jest.fn();
      const onSaved = jest.fn();
      renderModal(mockItemBase, true, onClose, onSaved);
      fillPrices();

      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(mockUpdateItemMutateAsync).toHaveBeenCalled();
      });

      expect(onSaved).not.toHaveBeenCalled();
      expect(onClose).not.toHaveBeenCalled();
    });

    it("does not propagate error when mutateAsync throws", async () => {
      mockUpdateItemMutateAsync.mockRejectedValue(new Error("Network error"));
      renderModal();
      fillPrices();

      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      // captureSentryException is called instead of re-throwing
      await waitFor(() => {
        expect(mockUpdateItemMutateAsync).toHaveBeenCalled();
      });
      // Modal stays open — onClose not called
      expect(screen.getByRole("presentation")).toBeInTheDocument();
    });
  });

  // ── Validation ─────────────────────────────────────────────────────────────

  describe("validation", () => {
    it("shows error when variationName is cleared and form is submitted", async () => {
      renderModal();

      fireEvent.change(
        document.querySelector(
          'input[name="variationName"]'
        ) as HTMLInputElement,
        { target: { value: "" } }
      );
      fillPrices();
      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(
          screen.getByText(/variation name is required/i)
        ).toBeInTheDocument();
      });
      expect(mockUpdateItemMutateAsync).not.toHaveBeenCalled();
    });

    it("shows error when purchasePrice is cleared", async () => {
      renderModal();

      fireEvent.change(
        document.querySelector(
          'input[name="purchasePrice"]'
        ) as HTMLInputElement,
        { target: { value: "" } }
      );
      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(
          screen.getByText(/purchase price is required/i)
        ).toBeInTheDocument();
      });
    });

    it("shows error when salesPrice is cleared", async () => {
      renderModal();

      fireEvent.change(
        document.querySelector('input[name="salesPrice"]') as HTMLInputElement,
        { target: { value: "" } }
      );
      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(
          screen.getByText(/sales price is required/i)
        ).toBeInTheDocument();
      });
    });

    it("shows error when minSalesPrice is cleared", async () => {
      renderModal();

      fireEvent.change(
        document.querySelector(
          'input[name="minSalesPrice"]'
        ) as HTMLInputElement,
        { target: { value: "" } }
      );
      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(
          screen.getByText(/min sales price is required/i)
        ).toBeInTheDocument();
      });
    });

    it("shows error when variationName exceeds 150 characters", async () => {
      renderModal();

      fireEvent.change(
        document.querySelector(
          'input[name="variationName"]'
        ) as HTMLInputElement,
        { target: { value: "a".repeat(151) } }
      );
      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(
          screen.getByText(/variation name must be at most 150 characters/i)
        ).toBeInTheDocument();
      });
    });

    it("rejects negative purchasePrice", async () => {
      renderModal();

      fireEvent.change(
        document.querySelector(
          'input[name="purchasePrice"]'
        ) as HTMLInputElement,
        { target: { value: "-1" } }
      );
      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(
          screen.getByText(/purchase price must be 0 or greater/i)
        ).toBeInTheDocument();
      });
    });

    it("accepts zero as a valid price", async () => {
      renderModal();
      fillPrices("0", "0", "0");

      fireEvent.click(screen.getByRole("button", { name: /save/i }));

      await waitFor(() => {
        expect(mockUpdateItemMutateAsync).toHaveBeenCalled();
      });
    });
  });

  // ── Unit-aware placeholders ────────────────────────────────────────────────

  describe("unit-aware label in pricing section headers", () => {
    it("shows unit label in purchase price field label when effectiveUnit is set", () => {
      // mockItemWithUnit has packSize set so unitFromItemBase mock returns "KG"
      renderModal(mockItemWithUnit);
      expect(
        screen.getByLabelText(/purchase price.*per kg/i)
      ).toBeInTheDocument();
    });

    it("shows generic label when effectiveUnit is undefined", () => {
      // mockItemMinimal has no packSize so unitFromItemBase mock returns undefined
      renderModal(mockItemMinimal);
      expect(screen.getByLabelText(/^purchase price\*$/i)).toBeInTheDocument();
    });
  });
});
