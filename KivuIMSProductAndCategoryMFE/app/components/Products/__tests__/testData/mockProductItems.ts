import { ProductItem } from "../../types/products";
import { ProductItemStatus } from "../../enums/productItems";

export const mockProductItem: ProductItem = {
  itemId: "ITEM-001",
  productId: "PROD-001",
  totalQuantity: 1,
  remainingQuantity: 1,
  state: ProductItemStatus.IN_STOCK,
  createdAt: "2025-01-10T10:00:00Z",
  updatedAt: "2025-01-10T10:00:00Z",
  lastUpdatedBy: "admin@kivunova.com",
  purchasePrice: 15.0,
  salesPrice: 20.5,
  weight: 0.15,
  height: 4.2,
  width: 1.8,
  color: "Silver",
  thickness: 0.5,
  packSize: "10 pcs",
  expirationDate: "2026-12-31",
  productionDate: "2024-11-01",
  lotNumber: "LOT-2024-111",
  storeId: "STORE-001",
  companyId: "COMP-001",
  createdBy: "admin@kivunova.com"
};

export const mockProductItem2: ProductItem = {
  ...mockProductItem,
  itemId: "ITEM-002",
  state: ProductItemStatus.CREATED,
  lotNumber: "LOT-2024-112"
};

export const mockProductItem3: ProductItem = {
  ...mockProductItem,
  itemId: "ITEM-003",
  state: ProductItemStatus.SOLD,
  remainingQuantity: 0
};

export const mockProductItems: ProductItem[] = [
  mockProductItem,
  mockProductItem2,
  mockProductItem3
];
