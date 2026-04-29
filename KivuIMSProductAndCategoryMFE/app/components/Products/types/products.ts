// products.ts - Type definitions for Product API

import { ProductStatus } from "../enums/products";
import { ProductItemStatus } from "../enums/productItems";
import { SellingMode } from "../enums/sellingMode";
import { Unit } from "../enums/unit";

export interface Product {
  // PRD Required Fields
  id: string;
  name: string;
  sellingMode: SellingMode;
  unit?: Unit;
  isActive?: boolean;
  createdAt: string;
  updatedAt: string;
  // Additional Business Fields (keeping existing)
  productCategory?: string;
  productSubcategory?: string;
  productSubcategoryItem?: string;
  leadTime?: number;
  dailyConsumption?: number;
  minSalesPrice?: number;
  purchasePrice?: number;
  description?: string;
  supplierId?: string;
  brandName?: string;
  status?: ProductStatus;
  /** Catalog product belongs to this store; categories are still company-wide. */
  storeId?: string;
  companyId?: string;
  createdBy?: string;
  updatedBy?: string;
  // GraphQL additional fields (from backend response)
  category?: string;
  categoryPath?: string;
  imageUrl?: string;
  baseUnit?: string;
  isPartialSellingAllowed?: boolean;
}

// Matches Proxy ListProductsInput / backend ProductListRequest.
// companyId is server-derived from token; do not send.
export interface GetProductListRequest {
  /** 0-based page number. Default 0. */
  page?: number;
  /** Page size. Default 20. Max 100. */
  size?: number;
  id?: string;
  brandName?: string;
  supplierId?: string;
  /** COMPANY_ADMIN: optional list filter by store; omit = all stores. */
  storeId?: string;
  name?: string;
  category?: string;
  categoryPath?: string;
  status?: ProductStatus;
  minSalesPrice?: number;
  maxSalesPrice?: number;
  minQuantityInStock?: number;
  maxQuantityInStock?: number;
  expirationDate?: string;
  expirationDateFrom?: string;
  expirationDateTo?: string;
}

// ✅ Fixed: Response should use 'listProducts' and 'products'
export interface GetProductListResponse {
  listProducts: {
    code: string;
    products: Product[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
}

// ✅ Updated: ProductFormData to match backend fields for create/update
export interface ProductFormData {
  // Required Fields
  name: string;
  sellingMode: SellingMode;
  // Optional Fields (matching backend UpdateProductInput)
  description?: string;
  supplierId?: string;
  brandName?: string;
  categoryId?: string;
  /** Edit form: category id (same as API `category`). */
  category?: string;
  baseUnit?: string;
  isPartialSellingAllowed?: boolean;
  /** Create product as company admin: required in UI; sent as CreateProductInput.storeId. */
  storeId?: string;
}

export interface CreateProductResponse {
  createProduct: {
    code: string;
    id: string;
  };
}

// ✅ Fixed: Match backend GetProductDetailInput which expects 'id' not 'productId'
export interface GetProductDetailRequest {
  id: string; // Changed from productId to id
}

export interface GetProductDetailResponse {
  getProductDetail: {
    code: string;
    product: Product;
  };
}

// ✅ Updated: UpdateProductRequest should match backend UpdateProductInput structure
export interface UpdateProductInput {
  id: string; // Required
  name?: string;
  /** Required on every update (matches GraphQL `String!`). */
  description: string;
  brandName?: string;
  supplierId?: string;
  category?: string;
  status?: ProductStatus;
  sellingMode?: SellingMode;
  baseUnit?: string;
  isPartialSellingAllowed?: boolean;
}

export interface UpdateProductRequest {
  input: UpdateProductInput; // Wrap in input object for GraphQL mutation
}

export interface UpdateProductResponse {
  updateProduct: {
    code: string;
    id: string;
  };
}

export interface DeleteProductResponse {
  deleteProduct: {
    code: string;
  };
}

// Product Item Interfaces (matches proxy/API response; price/salesPrice both supported)
export interface ProductItem {
  id: string;
  productId: string;
  totalQuantity: number;
  remainingQuantity: number;
  state: ProductItemStatus;
  createdAt: string;
  updatedAt: string;
  lastUpdatedBy: string;
  purchasePrice?: number;
  salesPrice?: number;
  price?: number; // API returns price; may map to salesPrice
  minSalesPrice?: number;
  variationName?: string;
  weight?: number;
  height?: number;
  width?: number;
  color?: string;
  thickness?: number;
  packSize?: string;
  material?: string;
  packagingType?: string;
  expirationDate?: string;
  productionDate?: string;
  lotNumber?: string;
  createdBy?: string;
  /** Always set on product items returned from the proxy (`ProductItem.storeId: String!`). */
  storeId: string;
  companyId?: string;
}

/** Form data for create/update product item. Maps to proxy CreateProductItemInput (salesPrice -> price). `storeId` set on create for COMPANY_ADMIN from form; store-scoped roles use JWT store in the hook. */
export interface ProductItemFormData {
  productId: string;
  /** COMPANY_ADMIN: required in UI; sent as CreateProductItemInput.storeId. */
  storeId?: string;
  totalQuantity: number;
  /** UNIT_BASED: fixed to UNIT. MEASURED: inherited from product `baseUnit` at submit. Sent as GraphQL `unit` when set. */
  unit?: Unit;
  // Additional Business Fields
  purchasePrice?: number;
  salesPrice?: number; // Sent as `price` in API
  minSalesPrice?: number;
  variationName?: string;
  // Physical attributes
  weight?: number;
  height?: number;
  width?: number;
  color?: string;
  thickness?: number;
  packSize?: string;
  material?: string;
  packagingType?: string;
  // Item-specific dates and identifiers
  expirationDate?: string;
  productionDate?: string;
  lotNumber?: string;
}

// Product Item Response Types
export interface GetProductItemListResponse {
  listProductItemsByProduct: {
    code: string;
    items: ProductItem[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
    pageSize: number;
  };
}

export interface GetProductItemDetailResponse {
  getProductItemDetail: {
    code: string;
    item: ProductItem;
  };
}

export interface CreateProductItemResponse {
  createProductItem: {
    code: string;
    id: string;
  };
}

export interface UpdateProductItemResponse {
  code: string;
  id: string;
}

export interface DeleteProductItemResponse {
  deleteProductItem: {
    code: string;
  };
}

export interface ProductItemSlim {
  id: string;
  state: ProductItemStatus;
}

export interface ListProductItemsResponse {
  listProductItemsByProduct: {
    code: string;
    items: ProductItemSlim[];
    totalElements: number;
  };
}

export interface EditProductItemFormData {
  variationName: string;
  lotNumber: string;
  purchasePrice: number | undefined;
  salesPrice: number | undefined;
  minSalesPrice: number | undefined;
  weight: number | undefined;
  height: number | undefined;
  width: number | undefined;
  thickness: number | undefined;
  color: string;
  material: string;
  packagingType: string;
  packSize: string;
}

export interface EditProductItemModalProps {
  open: boolean;
  onClose: () => void;
  item: ProductItem;
  onSaved: () => void;
}

export interface ValidationResult {
  valid: boolean;
  message?: string;
}

export type TranslateFn = (key: string, defaultValue: string) => string;

export interface BuildProductFormSchemaOptions {
  /** When true (company admin add-product flow), storeId is required. */
  requireStoreForCompanyAdmin?: boolean;
  /**
   * Schema variant which controls fields that differ between create and edit.
   * Defaults to "create" to preserve existing behaviour for callers that
   * have not yet been updated to pass a variant explicitly.
   */
  variant?: "create" | "edit";
}
