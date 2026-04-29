import { AlertBanner } from "@kivunova/kivufrontendcommon";
import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY,
} from "@kivunova/kivufrontendcommon";
import { GraphQLResponse } from "@kivunova/kivufrontendcommon";
import { SampleProductItems } from "../../components/Products/constants/productItems";
import { ProductItem } from "../../components/Products/types/products";
import { ProductItemStatus } from "../../components/Products/enums/productItems";
import {
  GetProductItemListRequest,
  GetProductItemListResponse,
  GetProductItemDetailRequest,
  GetProductItemDetailResponse,
  CreateProductItemRequest,
  CreateProductItemResponse,
  CreateProductItemsRequest,
  CreateProductItemsResponse,
  UpdateProductItemRequest,
  UpdateProductItemResponse,
  DeleteProductItemRequest,
  DeleteProductItemResponse,
} from "../types/productItem";

/**
 * Mock GraphQL API function for Product Items
 * Simulates API responses using sample data
 * Returns data in same format as real API would
 */
export const mockFetchProductItemGraphQL = async <T, E>(
  query: string,
  variables: E,
  setAlert: (alert: AlertBanner) => void,
): Promise<T> => {
  // Simulate network delay (100-300ms)
  await new Promise((resolve) =>
    setTimeout(resolve, Math.random() * 200 + 100),
  );

  // Extract operation name from query
  const operationMatch = query.match(/mutation\s+(\w+)/);
  const operationName = operationMatch ? operationMatch[1] : "";

  // Handle different operations
  switch (operationName) {
    case "GetProductItemList": {
      const input = (variables as { input: GetProductItemListRequest }).input;
      // Get all productItems from mock data store and filter as needed
      let filteredItems = [...SampleProductItems];

      // Filter by productId if provided
      if (input.productId) {
        filteredItems = filteredItems.filter(
          (item) => item.productId === input.productId,
        );
      }

      // Filter by storeId if provided (for mock API, we skip this to allow development flexibility)
      // In production API, this would be strict filtering
      // if (input.storeId) {
      //   filteredItems = filteredItems.filter(
      //     (item) => item.storeId === input.storeId
      //   );
      // }

      // Filter by companyId if provided (for mock API, we skip this to allow development flexibility)
      // In production API, this would be strict filtering
      // if (input.companyId) {
      //   filteredItems = filteredItems.filter(
      //     (item) => item.companyId === input.companyId
      //   );
      // }

      const response: GraphQLResponse<GetProductItemListResponse> = {
        data: {
          getProductItemList: {
            code: API_RESPONSE_CODE.OK,
            productItemList: filteredItems,
          },
        },
      };

      return response.data as T;
    }

    case "GetProductItemDetail": {
      const input = (variables as { input: GetProductItemDetailRequest }).input;
      // Find productItem in mock data store
      const item = SampleProductItems.find(
        (item) => item.itemId === input.itemId,
      );

      if (!item) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.NOT_FOUND,
        });
        throw new Error("Product item not found");
      }

      const response: GraphQLResponse<GetProductItemDetailResponse> = {
        data: {
          getProductItemDetail: {
            code: API_RESPONSE_CODE.OK,
            productItem: item,
          },
        },
      };

      return response.data as T;
    }

    case "CreateProductItem": {
      const input = (variables as { input: CreateProductItemRequest }).input;
      const formData = input.productItem;

      // Generate unique item ID using timestamp and random number to avoid collisions
      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);
      const newItemId = `ITEM-${timestamp}-${random}`;
      const now = new Date().toISOString();

      const newItem: ProductItem = {
        itemId: newItemId,
        productId: formData.productId,
        totalQuantity: formData.totalQuantity,
        remainingQuantity: formData.totalQuantity, // Backend sets this to totalQuantity on creation
        state: ProductItemStatus.CREATED, // Backend defaults to CREATED
        createdAt: now,
        updatedAt: now,
        lastUpdatedBy: formData.lastUpdatedBy,
        purchasePrice: formData.purchasePrice,
        salesPrice: formData.salesPrice,
        weight: formData.weight,
        height: formData.height,
        width: formData.width,
        color: formData.color,
        thickness: formData.thickness,
        packSize: formData.packSize,
        expirationDate: formData.expirationDate,
        productionDate: formData.productionDate,
        lotNumber: formData.lotNumber,
        storeId: formData.storeId,
        companyId: formData.companyId,
      };

      // Add productItem to mock data store (in real implementation, this would be persisted by backend)
      SampleProductItems.push(newItem);

      const response: GraphQLResponse<CreateProductItemResponse> = {
        data: {
          createProductItem: {
            code: API_RESPONSE_CODE.OK,
            productItem: newItem,
          },
        },
      };

      return response.data as T;
    }

    case "CreateProductItems": {
      const input = (variables as { input: CreateProductItemsRequest }).input;
      const formData = input.productItem;
      const quantity = input.quantity;

      const now = new Date().toISOString();
      const createdItems: ProductItem[] = [];
      const baseTimestamp = Date.now();

      // Generate multiple productItems with unique IDs
      for (let i = 0; i < quantity; i++) {
        // Use base timestamp + index + random to ensure uniqueness even when called rapidly
        const random = Math.floor(Math.random() * 10000);
        const newItemId = `ITEM-${baseTimestamp}-${i}-${random}`;

        const newItem: ProductItem = {
          itemId: newItemId,
          productId: formData.productId,
          totalQuantity: formData.totalQuantity,
          remainingQuantity: formData.totalQuantity,
          state: ProductItemStatus.CREATED,
          createdAt: now,
          updatedAt: now,
          lastUpdatedBy: formData.lastUpdatedBy,
          purchasePrice: formData.purchasePrice,
          salesPrice: formData.salesPrice,
          weight: formData.weight,
          height: formData.height,
          width: formData.width,
          color: formData.color,
          thickness: formData.thickness,
          packSize: formData.packSize,
          expirationDate: formData.expirationDate,
          productionDate: formData.productionDate,
          lotNumber: formData.lotNumber,
          storeId: formData.storeId,
          companyId: formData.companyId,
        };

        createdItems.push(newItem);
        // Add each productItem to mock data store (in real implementation, backend would persist these)
        SampleProductItems.push(newItem);
      }

      const response: GraphQLResponse<CreateProductItemsResponse> = {
        data: {
          createProductItems: {
            code: API_RESPONSE_CODE.OK,
            productItems: createdItems,
          },
        },
      };

      return response.data as T;
    }

    case "UpdateProductItem": {
      const input = (variables as { input: UpdateProductItemRequest }).input;
      const updatedItem = input.productItem;

      // Find and update item in sample data
      const index = SampleProductItems.findIndex(
        (item) => item.itemId === updatedItem.itemId,
      );

      if (index === -1) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.NOT_FOUND,
        });
        throw new Error("Product item not found");
      }

      // Update productItem in mock data store
      SampleProductItems[index] = {
        ...updatedItem,
        updatedAt: new Date().toISOString(),
      };

      const response: GraphQLResponse<UpdateProductItemResponse> = {
        data: {
          updateProductItem: {
            code: API_RESPONSE_CODE.OK,
            productItem: SampleProductItems[index],
          },
        },
      };

      return response.data as T;
    }

    case "DeleteProductItem": {
      const input = (variables as { input: DeleteProductItemRequest }).input;

      // Find productItem in mock data store
      const index = SampleProductItems.findIndex(
        (item) => item.itemId === input.itemId,
      );

      if (index === -1) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.NOT_FOUND,
        });
        throw new Error("Product item not found");
      }

      // Remove productItem from mock data store
      SampleProductItems.splice(index, 1);

      const response: GraphQLResponse<DeleteProductItemResponse> = {
        data: {
          deleteProductItem: {
            code: API_RESPONSE_CODE.OK,
          },
        },
      };

      return response.data as T;
    }

    default:
      throw new Error(`Unknown operation: ${operationName}`);
  }
};
