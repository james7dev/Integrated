import { toGraphQLBaseUnit } from "../../../utils/toGraphQLBaseUnit";
import { SellingMode } from "../enums/sellingMode";
import { Unit } from "../enums/unit";
import { Product, ProductItem } from "../types/products";

/**
 * Formats SellingMode enum for display
 */
export const formatSellingMode = (mode: SellingMode): string => {
  const modeMap: Record<SellingMode, string> = {
    [SellingMode.SINGLE_ITEM]: "Single Item",
    [SellingMode.UNIT_BASED]: "Unit Based (Piece)",
    [SellingMode.MEASURED]: "Measured"
  };
  return modeMap[mode] || mode;
};

/**
 * Formats Unit enum for display (aligned with `UNIT_DISPLAY_LABELS` in modals).
 */
export const formatUnit = (unit: Unit): string => {
  const unitMap: Record<Unit, string> = {
    [Unit.UNIT]: "Unit",
    [Unit.G]: "Gram (g)",
    [Unit.KG]: "Kilogram (kg)",
    [Unit.ML]: "Milliliter (ml)",
    [Unit.L]: "Liter (L)",
    [Unit.CM]: "Centimeter (cm)",
    [Unit.M]: "Meter (m)",
    [Unit.MM]: "Millimeter (mm)",
    [Unit.SQCM]: "Square Centimeter (cm²)",
    [Unit.OZ]: "Ounce (oz)",
    [Unit.LB]: "Pound (lb)",
    [Unit.BOTTLE]: "Bottle"
  };
  return unitMap[unit] || unit;
};

/**
 * Formats API/base-unit strings for product detail (handles legacy `LITER` / `METER`).
 */
export const formatBaseUnitForDisplay = (raw?: string | null): string => {
  if (raw == null || String(raw).trim() === "") return "-";
  const normalized = toGraphQLBaseUnit(raw) ?? String(raw).trim().toUpperCase();
  const asUnit = normalized as Unit;
  if (Object.values(Unit).includes(asUnit)) {
    return formatUnit(asUnit);
  }
  return raw;
};

/**
 * Formats date string for display
 */
export const formatDate = (dateString?: string): string => {
  if (!dateString) return "-";
  try {
    return new Date(dateString).toLocaleString();
  } catch {
    return dateString;
  }
};

/**
 * Formats price/currency for display
 */
export const formatPrice = (price?: number): string => {
  if (price === undefined || price === null) return "-";
  return `$${price.toFixed(2)}`;
};

/**
 * Formats ProductItemStatus enum for display
 */
export const formatProductItemStatus = (status: string): string => {
  return status
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
};

/**
 * Gets the product detail fields array for display
 * ✅ Updated to match actual backend response structure
 */
export const getProductDetailFields = (
  product: Product
): [string, string | undefined | number | boolean][] => {
  return [
    // Core Product Information
    ["Product ID", product.id],
    ["Name", product.name],
    ["Description", product.description],

    // Classification & Organization
    ["Category ID", product.category],
    ["Category Path", product.categoryPath],
    ["Brand Name", product.brandName],
    ["Supplier ID", product.supplierId],

    // Selling Configuration
    ["Selling Mode", formatSellingMode(product.sellingMode)],
    ["Base Unit", formatBaseUnitForDisplay(product.baseUnit)],
    ["Partial Selling Allowed", product.isPartialSellingAllowed ? "Yes" : "No"],

    // Status & Media
    ["Status", product.status],
    ["Image URL", product.imageUrl || "-"],

    // System Information
    ["Company ID", product.companyId],
    ["Store ID", product.storeId ?? "-"],
    ["Created By", product.createdBy],
    ["Updated By", product.updatedBy],
    ["Created At", formatDate(product.createdAt)],
    ["Updated At", formatDate(product.updatedAt)]
  ];
};

/**
 * Gets the product item detail fields array for display
 */
export const getProductItemDetailFields = (
  productItem: ProductItem,
  product?: Product
): [string, string | undefined | number][] => {
  return [
    ["Item ID", productItem?.id],
    ["Product Name", product?.name],
    ["Status", formatProductItemStatus(productItem.state)],
    ["Total Quantity", productItem.totalQuantity],
    ["Remaining Quantity", productItem.remainingQuantity],
    [
      "Purchase Price",
      productItem.purchasePrice ? formatPrice(productItem.purchasePrice) : "-"
    ],
    [
      "Sales Price",
      productItem.salesPrice ? formatPrice(productItem.salesPrice) : "-"
    ],
    ["Lot Number", productItem.lotNumber],
    ["Weight", productItem.weight ? `${productItem.weight} kg` : "-"],
    ["Height", productItem.height ? `${productItem.height} cm` : "-"],
    ["Width", productItem.width ? `${productItem.width} cm` : "-"],
    ["Color", productItem.color],
    ["Thickness", productItem.thickness ? `${productItem.thickness} cm` : "-"],
    ["Pack Size", productItem.packSize],
    [
      "Expiration Date",
      productItem.expirationDate ? formatDate(productItem.expirationDate) : "-"
    ],
    [
      "Production Date",
      productItem.productionDate ? formatDate(productItem.productionDate) : "-"
    ],
    ["Created At", formatDate(productItem.createdAt)],
    ["Updated At", formatDate(productItem.updatedAt)],
    ["Last Updated By", productItem.lastUpdatedBy],
    ["Store ID", productItem.storeId],
    ["Company ID", productItem.companyId]
  ];
};
