import { Product } from "../../types/products";
import { ProductStatus } from "../../enums/products";
import { SellingMode } from "../../enums/sellingMode";
import { Unit } from "../../enums/unit";

export const mockProduct: Product = {
  id: "PROD-001",
  name: "BoomHigh Vape Cartridge",
  sellingMode: SellingMode.SINGLE_ITEM,
  unit: Unit.UNIT,
  isActive: true,
  createdAt: "2025-01-05T10:15:00Z",
  updatedAt: "2025-02-12T08:30:00Z",
  productCategory: "Vapes",
  productSubcategory: "Cartridges",
  productSubcategoryItem: "BoomHigh 500mg",
  leadTime: 7,
  dailyConsumption: 50,
  minSalesPrice: 20.5,
  purchasePrice: 15.0,
  description: "High-quality vape cartridge",
  supplierId: "SUP-001",
  brandName: "BoomHigh",
  status: ProductStatus.ACTIVE,
  storeId: "STORE-001",
  companyId: "COMP-001",
  createdBy: "admin@kivunova.com",
  updatedBy: "admin@kivunova.com"
};

export const mockProductUnitBased: Product = {
  ...mockProduct,
  id: "PROD-002",
  name: "Bulk Vape Cartridges",
  sellingMode: SellingMode.UNIT_BASED,
  unit: Unit.UNIT
};

export const mockProductMeasured: Product = {
  ...mockProduct,
  id: "PROD-003",
  name: "Liquid Vape Oil",
  sellingMode: SellingMode.MEASURED,
  unit: Unit.ML,
  baseUnit: "ML"
};

export const mockProducts: Product[] = [
  mockProduct,
  mockProductUnitBased,
  mockProductMeasured
];
