import {
  ProductItem,
  ProductItemFormData
} from "../../components/Products/types/products";

export interface GetProductItemListRequest {
  productId?: string;
  /** Filter by status (ProductItemState: IN_STOCK, RESERVED, SOLD, etc.) */
  status?: string;
  /** Partial search on variationName and lotNumber */
  nameSearch?: string;
  /** 0-based page. Default 0. */
  page?: number;
  /** Page size. Default 20. Max 100. */
  pageSize?: number;
  /**
   * COMPANY_ADMIN: optional filter — only items for this store.
   * Omitted = all stores. Ignored for store-scoped roles (API uses JWT store).
   */
  storeId?: string;
}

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

export interface GetProductItemDetailRequest {
  id: string;
}

export interface GetProductItemDetailResponse {
  getProductItemDetail: {
    code: string;
    item: ProductItem;
  };
}

export interface CreateProductItemRequest {
  productItem: ProductItemFormData;
}

/** Matches proxy CreateProductItemInput — variationName, prices required; storeId for company admin. */
export interface CreateProductItemInput {
  productId: string;
  /** Required when acting as COMPANY_ADMIN; must match JWT store for store-scoped users when sent. */
  storeId?: string;
  totalQuantity: number;
  /** Optional. Use for validation (e.g. UNIT for UNIT_BASED). When provided, backend uses instead of product.baseUnit. */
  unit?: string;
  variationName: string;
  lotNumber?: string;
  purchasePrice: number;
  price: number;
  minSalesPrice: number;
  expirationDate?: string;
  productionDate?: string;
  weight?: number;
  height?: number;
  width?: number;
  thickness?: number;
  color?: string;
  material?: string;
  packagingType?: string;
  packSize?: string;
}

// FIXED: API returns id directly, not nested productItem object
export interface CreateProductItemResponse {
  createProductItem: {
    code: string;
    id: string;
  };
}

/** Matches proxy `UpdateProductItemInput` — label, lot, prices, and physical specs. */
export interface UpdateProductItemInput {
  id: string;
  variationName?: string;
  lotNumber?: string;
  purchasePrice?: number;
  price?: number;
  minSalesPrice?: number;
  weight?: number;
  height?: number;
  width?: number;
  thickness?: number;
  color?: string;
  material?: string;
  packagingType?: string;
  packSize?: string;
}

/** Hook input: full `ProductItem` is mapped to GraphQL input. */
export interface UpdateProductItemRequest {
  productItem: ProductItem;
}

// FIXED: API returns id directly, not nested productItem object
export interface UpdateProductItemResponse {
  updateProductItem: {
    code: string;
    id: string;
  };
}

export interface DeleteProductItemRequest {
  id: string;
}

export interface DeleteProductItemResponse {
  deleteProductItem: {
    code: string;
  };
}
