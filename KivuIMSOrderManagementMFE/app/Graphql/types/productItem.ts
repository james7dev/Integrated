import {
  ProductItem,
  ProductItemFormData
} from "../../components/Products/types/products";

export interface GetProductItemListRequest {
  productId?: string;
  storeId?: string;
  companyId?: string;
}

export interface GetProductItemListResponse {
  getProductItemList: {
    code: string;
    productItemList: ProductItem[];
  };
}

export interface GetProductItemDetailRequest {
  itemId: string;
}

export interface GetProductItemDetailResponse {
  getProductItemDetail: {
    code: string;
    productItem: ProductItem;
  };
}

export interface CreateProductItemRequest {
  productItem: ProductItemFormData;
}

export interface CreateProductItemResponse {
  createProductItem: {
    code: string;
    productItem: ProductItem;
  };
}

export interface CreateProductItemsRequest {
  productItem: ProductItemFormData;
  quantity: number;
}

export interface CreateProductItemsResponse {
  createProductItems: {
    code: string;
    productItems: ProductItem[];
  };
}

export interface UpdateProductItemRequest {
  productItem: ProductItem;
}

export interface UpdateProductItemResponse {
  updateProductItem: {
    code: string;
    productItem: ProductItem;
  };
}

export interface DeleteProductItemRequest {
  itemId: string;
}

export interface DeleteProductItemResponse {
  deleteProductItem: {
    code: string;
  };
}
