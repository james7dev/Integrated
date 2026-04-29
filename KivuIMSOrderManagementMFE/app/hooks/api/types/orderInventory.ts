/**
 * Types for order-scoped product / product-item GraphQL responses
 * (`app/Graphql/querries/orderInventoryQuery.ts`).
 *
 * **Print / order lines:** use `getOrder` / `OrderItem.variationName` and `detail` from OMS. Inventory item/product detail hooks are for pickers and
 * `EditOrderLineModal`, not for N+1 print resolution.
 *
 * Picker hooks (`useListProductsPicker`, `useListProductItemsByProduct`) are
 * for the add-line UI.
 */

export interface ListProductsPickerInput {
  page?: number;
  size?: number;
  name?: string;
  status?: string;
}

export interface ProductPickerRow {
  id: string;
  name: string;
  sellingMode: string;
  baseUnit?: string | null;
}

export interface ListProductsPickerResponse {
  listProducts: {
    code: string;
    products: ProductPickerRow[] | null;
    totalElements?: number | null;
    totalPages?: number | null;
    currentPage?: number | null;
    pageSize?: number | null;
  };
}

/** Single inventory row / SKU line (list-by-product and get-detail share this shape). */
export interface ProductItem {
  id: string;
  productId: string;
  variationName?: string | null;
  remainingQuantity: number;
  reservedQuantity?: number | null;
  state: string;
}

export interface ListProductItemsByProductResponse {
  listProductItemsByProduct: {
    code: string;
    items: ProductItem[] | null;
  };
}

export interface GetProductItemDetailForOrderResponse {
  getProductItemDetail: {
    code: string;
    item: ProductItem | null;
  };
}

export interface ProductDetailRow {
  id: string;
  name: string;
  sellingMode: string;
  baseUnit?: string | null;
}

export interface GetProductDetailForOrderResponse {
  getProductDetail: {
    code: string;
    product: ProductDetailRow | null;
  };
}
