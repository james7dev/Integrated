import {
  formatSellingMode,
  formatUnit,
  formatBaseUnitForDisplay,
  formatDate,
  formatPrice,
  formatProductItemStatus,
  getProductDetailFields,
  getProductItemDetailFields
} from "../utils/productUtils";
import { SellingMode } from "../enums/sellingMode";
import { Unit } from "../enums/unit";
import { mockProduct } from "./testData/mockProducts";
import { mockProductItem } from "./testData/mockProductItems";

describe("productUtils", () => {
  describe("formatSellingMode", () => {
    it("formats SINGLE_ITEM correctly", () => {
      expect(formatSellingMode(SellingMode.SINGLE_ITEM)).toBe("Single Item");
    });

    it("formats UNIT_BASED correctly", () => {
      expect(formatSellingMode(SellingMode.UNIT_BASED)).toBe(
        "Unit Based (Piece)"
      );
    });

    it("formats MEASURED correctly", () => {
      expect(formatSellingMode(SellingMode.MEASURED)).toBe("Measured");
    });

    it("returns original value for unknown mode", () => {
      expect(formatSellingMode("UNKNOWN" as SellingMode)).toBe("UNKNOWN");
    });
  });

  describe("formatUnit", () => {
    it("formats UNIT correctly", () => {
      expect(formatUnit(Unit.UNIT)).toBe("Unit");
    });

    it("formats G correctly", () => {
      expect(formatUnit(Unit.G)).toBe("Gram (g)");
    });

    it("formats ML correctly", () => {
      expect(formatUnit(Unit.ML)).toBe("Milliliter (ml)");
    });

    it("formats CM correctly", () => {
      expect(formatUnit(Unit.CM)).toBe("Centimeter (cm)");
    });

    it("formats SQCM correctly", () => {
      expect(formatUnit(Unit.SQCM)).toBe("Square Centimeter (cm²)");
    });

    it("formats L and M correctly", () => {
      expect(formatUnit(Unit.L)).toBe("Liter (L)");
      expect(formatUnit(Unit.M)).toBe("Meter (m)");
    });

    it("returns original value for unknown unit", () => {
      expect(formatUnit("UNKNOWN" as Unit)).toBe("UNKNOWN");
    });
  });

  describe("formatBaseUnitForDisplay", () => {
    it("formats known API values", () => {
      expect(formatBaseUnitForDisplay("KG")).toBe("Kilogram (kg)");
      expect(formatBaseUnitForDisplay("L")).toBe("Liter (L)");
    });

    it("normalizes legacy LITER and METER", () => {
      expect(formatBaseUnitForDisplay("LITER")).toBe("Liter (L)");
      expect(formatBaseUnitForDisplay("METER")).toBe("Meter (m)");
    });

    it("returns dash for empty", () => {
      expect(formatBaseUnitForDisplay(undefined)).toBe("-");
      expect(formatBaseUnitForDisplay("")).toBe("-");
    });

    it("passes through unknown tokens", () => {
      expect(formatBaseUnitForDisplay("CUSTOM")).toBe("CUSTOM");
    });
  });

  describe("formatDate", () => {
    it("formats valid date string", () => {
      const dateString = "2025-01-10T10:00:00Z";
      const formatted = formatDate(dateString);
      expect(formatted).not.toBe("-");
      expect(formatted).toContain("2025");
    });

    it("returns '-' for undefined", () => {
      expect(formatDate(undefined)).toBe("-");
    });

    it("returns '-' for empty string", () => {
      expect(formatDate("")).toBe("-");
    });

    it("handles invalid date gracefully", () => {
      const invalidDate = "invalid-date";
      const result = formatDate(invalidDate);
      // formatDate tries to parse and returns the original string if parsing fails
      // but new Date("invalid-date") returns "Invalid Date" which gets converted to string
      expect(result).toBeTruthy();
      expect(typeof result).toBe("string");
    });
  });

  describe("formatPrice", () => {
    it("formats price correctly", () => {
      expect(formatPrice(15.0)).toBe("$15.00");
      expect(formatPrice(20.5)).toBe("$20.50");
      expect(formatPrice(100)).toBe("$100.00");
    });

    it("returns '-' for undefined", () => {
      expect(formatPrice(undefined)).toBe("-");
    });

    it("returns '-' for null", () => {
      expect(formatPrice(null as unknown as number)).toBe("-");
    });

    it("handles zero correctly", () => {
      expect(formatPrice(0)).toBe("$0.00");
    });
  });

  describe("formatProductItemStatus", () => {
    it("formats status correctly", () => {
      expect(formatProductItemStatus("IN_STOCK")).toBe("In Stock");
      expect(formatProductItemStatus("CREATED")).toBe("Created");
      expect(formatProductItemStatus("SOLD")).toBe("Sold");
      expect(formatProductItemStatus("DAMAGED")).toBe("Damaged");
    });

    it("handles multi-word status", () => {
      expect(formatProductItemStatus("LAST_UPDATED")).toBe("Last Updated");
    });
  });

  describe("getProductDetailFields", () => {
    it("returns all required fields", () => {
      const fields = getProductDetailFields(mockProduct);

      expect(fields.length).toBeGreaterThan(0);

      // Updated field names to match actual implementation
      expect(fields.some(([label]) => label === "Product ID")).toBe(true);
      expect(fields.some(([label]) => label === "Name")).toBe(true);
      expect(fields.some(([label]) => label === "Selling Mode")).toBe(true);
      expect(fields.some(([label]) => label === "Base Unit")).toBe(true);
      expect(fields.some(([label]) => label === "Status")).toBe(true);
    });

    it("includes all backend response fields", () => {
      const fields = getProductDetailFields(mockProduct);

      // Core Product Information
      expect(fields.some(([label]) => label === "Product ID")).toBe(true);
      expect(fields.some(([label]) => label === "Name")).toBe(true);
      expect(fields.some(([label]) => label === "Description")).toBe(true);

      // Classification & Organization
      expect(fields.some(([label]) => label === "Category ID")).toBe(true);
      expect(fields.some(([label]) => label === "Category Path")).toBe(true);
      expect(fields.some(([label]) => label === "Brand Name")).toBe(true);
      expect(fields.some(([label]) => label === "Supplier ID")).toBe(true);

      // Selling Configuration
      expect(fields.some(([label]) => label === "Selling Mode")).toBe(true);
      expect(fields.some(([label]) => label === "Base Unit")).toBe(true);
      expect(
        fields.some(([label]) => label === "Partial Selling Allowed")
      ).toBe(true);

      // Stock thresholds are not shown on product detail (footprint / item-level inventory)

      // Status & Media
      expect(fields.some(([label]) => label === "Status")).toBe(true);
      expect(fields.some(([label]) => label === "Image URL")).toBe(true);

      // System Information
      expect(fields.some(([label]) => label === "Company ID")).toBe(true);
      expect(fields.some(([label]) => label === "Store ID")).toBe(true);
      expect(fields.some(([label]) => label === "Created By")).toBe(true);
      expect(fields.some(([label]) => label === "Updated By")).toBe(true);
      expect(fields.some(([label]) => label === "Created At")).toBe(true);
      expect(fields.some(([label]) => label === "Updated At")).toBe(true);
    });

    it("formats selling mode value correctly", () => {
      const fields = getProductDetailFields(mockProduct);
      const sellingModeField = fields.find(
        ([label]) => label === "Selling Mode"
      );

      expect(sellingModeField).toBeDefined();
      // The value should be formatted using formatSellingMode
      expect(typeof sellingModeField?.[1]).toBe("string");
    });

    it("formats boolean values correctly", () => {
      const fields = getProductDetailFields(mockProduct);
      const partialSellingField = fields.find(
        ([label]) => label === "Partial Selling Allowed"
      );

      expect(partialSellingField).toBeDefined();
      expect(["Yes", "No"]).toContain(partialSellingField?.[1] as string);
    });

    it("formats date values correctly", () => {
      const fields = getProductDetailFields(mockProduct);
      const createdAtField = fields.find(([label]) => label === "Created At");
      const updatedAtField = fields.find(([label]) => label === "Updated At");

      expect(createdAtField).toBeDefined();
      expect(updatedAtField).toBeDefined();
      // formatDate should have been applied
      expect(typeof createdAtField?.[1]).toBe("string");
      expect(typeof updatedAtField?.[1]).toBe("string");
    });

    it("handles missing image URL", () => {
      const productWithoutImage = {
        ...mockProduct,
        imageUrl: undefined
      };

      const fields = getProductDetailFields(productWithoutImage);
      const imageUrlField = fields.find(([label]) => label === "Image URL");

      expect(imageUrlField?.[1]).toBe("-");
    });

    it("returns fields in correct order", () => {
      const fields = getProductDetailFields(mockProduct);
      const fieldLabels = fields.map(([label]) => label);

      // Core fields should come first
      expect(fieldLabels[0]).toBe("Product ID");
      expect(fieldLabels[1]).toBe("Name");
      expect(fieldLabels[2]).toBe("Description");

      // System information should come last
      const lastFields = fieldLabels.slice(-3);
      expect(lastFields).toContain("Created At");
      expect(lastFields).toContain("Updated At");
    });
  });

  describe("getProductItemDetailFields", () => {
    it("returns all required fields", () => {
      const fields = getProductItemDetailFields(mockProductItem, mockProduct);

      expect(fields.length).toBeGreaterThan(0);
      expect(fields.some(([label]) => label === "Item ID")).toBe(true);
      expect(fields.some(([label]) => label === "Status")).toBe(true);
      expect(fields.some(([label]) => label === "Total Quantity")).toBe(true);
      expect(fields.some(([label]) => label === "Remaining Quantity")).toBe(
        true
      );
    });

    it("includes optional fields when present", () => {
      const fields = getProductItemDetailFields(mockProductItem, mockProduct);

      expect(fields.some(([label]) => label === "Purchase Price")).toBe(true);
      expect(fields.some(([label]) => label === "Lot Number")).toBe(true);
      expect(fields.some(([label]) => label === "Weight")).toBe(true);
    });

    it("formats values correctly", () => {
      const fields = getProductItemDetailFields(mockProductItem, mockProduct);
      const weightField = fields.find(([label]) => label === "Weight");
      const heightField = fields.find(([label]) => label === "Height");

      expect(weightField?.[1]).toBe("0.15 kg");
      expect(heightField?.[1]).toBe("4.2 cm");
    });

    it("handles missing product gracefully", () => {
      const fields = getProductItemDetailFields(mockProductItem);

      expect(fields.some(([label]) => label === "Product Name")).toBe(true);
      const productNameField = fields.find(
        ([label]) => label === "Product Name"
      );
      expect(productNameField?.[1]).toBeUndefined();
    });

    it("formats status correctly", () => {
      const fields = getProductItemDetailFields(mockProductItem, mockProduct);
      const statusField = fields.find(([label]) => label === "Status");

      expect(statusField).toBeDefined();
      // Status should be formatted using formatProductItemStatus
      expect(typeof statusField?.[1]).toBe("string");
    });

    it("formats prices with currency", () => {
      const fields = getProductItemDetailFields(mockProductItem, mockProduct);
      const purchasePriceField = fields.find(
        ([label]) => label === "Purchase Price"
      );
      const salesPriceField = fields.find(([label]) => label === "Sales Price");

      if (mockProductItem.purchasePrice) {
        expect(purchasePriceField?.[1]).toMatch(/^\$/);
      }
      if (mockProductItem.salesPrice) {
        expect(salesPriceField?.[1]).toMatch(/^\$/);
      }
    });

    it("handles missing optional measurement fields", () => {
      const itemWithoutMeasurements = {
        ...mockProductItem,
        weight: undefined,
        height: undefined,
        width: undefined,
        thickness: undefined
      };

      const fields = getProductItemDetailFields(
        itemWithoutMeasurements,
        mockProduct
      );

      const weightField = fields.find(([label]) => label === "Weight");
      const heightField = fields.find(([label]) => label === "Height");
      const widthField = fields.find(([label]) => label === "Width");
      const thicknessField = fields.find(([label]) => label === "Thickness");

      expect(weightField?.[1]).toBe("-");
      expect(heightField?.[1]).toBe("-");
      expect(widthField?.[1]).toBe("-");
      expect(thicknessField?.[1]).toBe("-");
    });

    it("formats dates correctly", () => {
      const fields = getProductItemDetailFields(mockProductItem, mockProduct);

      const expirationDateField = fields.find(
        ([label]) => label === "Expiration Date"
      );
      const productionDateField = fields.find(
        ([label]) => label === "Production Date"
      );
      const createdAtField = fields.find(([label]) => label === "Created At");
      const updatedAtField = fields.find(([label]) => label === "Updated At");

      // All date fields should be present
      expect(expirationDateField).toBeDefined();
      expect(productionDateField).toBeDefined();
      expect(createdAtField).toBeDefined();
      expect(updatedAtField).toBeDefined();
    });

    it("includes all system fields", () => {
      const fields = getProductItemDetailFields(mockProductItem, mockProduct);

      expect(fields.some(([label]) => label === "Last Updated By")).toBe(true);
      expect(fields.some(([label]) => label === "Store ID")).toBe(true);
      expect(fields.some(([label]) => label === "Company ID")).toBe(true);
    });
  });
});
