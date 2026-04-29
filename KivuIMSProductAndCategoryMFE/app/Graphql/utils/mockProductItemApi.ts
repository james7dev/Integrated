import { AlertBanner } from "@kivunova/kivufrontendcommon";
import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY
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
  CreateProductItemInput,
  CreateProductItemResponse,
  UpdateProductItemInput,
  UpdateProductItemResponse,
  DeleteProductItemRequest,
  DeleteProductItemResponse
} from "../types/productItem";

/**
 * Mock GraphQL API function for Product Items
 * Simulates API responses using sample data
 * Returns data in same format as real API would
 */
export const mockFetchProductItemGraphQL = async <T, E>(
  query: string,
  variables: E,
  setAlert: (alert: AlertBanner) => void
): Promise<T> => {
  // Simulate network delay (100-300ms)
  await new Promise((resolve) =>
    setTimeout(resolve, Math.random() * 200 + 100)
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
          (item) => item.productId === input.productId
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

      // FIX: response key must be `listProductItemsByProduct` with an `items` array,
      // matching the structure the hook destructures:
      //   const { items, code } = response.listProductItemsByProduct;
      // Previously used `getProductItemList.productItemList` which caused a crash.
      const response: GraphQLResponse<GetProductItemListResponse> = {
        data: {
          listProductItemsByProduct: {
            code: API_RESPONSE_CODE.OK,
            items: filteredItems
          }
        }
      };

      return response.data as T;
    }

    case "GetProductItemDetail": {
      const input = (variables as { input: GetProductItemDetailRequest }).input;
      // Find productItem in mock data store
      const item = SampleProductItems.find((item) => item.id === input.id);

      if (!item) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.NOT_FOUND
        });
        throw new Error("Product item not found");
      }

      const response: GraphQLResponse<GetProductItemDetailResponse> = {
        data: {
          getProductItemDetail: {
            code: API_RESPONSE_CODE.OK,
            item
          }
        }
      };

      return response.data as T;
    }

    case "CreateProductItem": {
      const gqlInput = (variables as { input: CreateProductItemInput }).input;

      const timestamp = Date.now();
      const random = Math.floor(Math.random() * 10000);
      const newId = `ITEM-${timestamp}-${random}`;
      const now = new Date().toISOString();

      const newItem: ProductItem = {
        id: newId,
        productId: gqlInput.productId,
        storeId: gqlInput.storeId?.trim() || "STORE-MOCK",
        totalQuantity: gqlInput.totalQuantity,
        remainingQuantity: gqlInput.totalQuantity,
        state: ProductItemStatus.CREATED,
        createdAt: now,
        updatedAt: now,
        lastUpdatedBy: "mock",
        purchasePrice: gqlInput.purchasePrice,
        salesPrice: gqlInput.price,
        minSalesPrice: gqlInput.minSalesPrice,
        variationName: gqlInput.variationName,
        weight: gqlInput.weight,
        height: gqlInput.height,
        width: gqlInput.width,
        color: gqlInput.color,
        thickness: gqlInput.thickness,
        packSize: gqlInput.packSize,
        material: gqlInput.material,
        packagingType: gqlInput.packagingType,
        expirationDate: gqlInput.expirationDate,
        productionDate: gqlInput.productionDate,
        lotNumber: gqlInput.lotNumber
      };

      // Add productItem to mock data store (in real implementation, this would be persisted by backend)
      SampleProductItems.push(newItem);

      // FIX: return only `id`, not the full `productItem` object.
      // The hook reads `const id = createResult.id` — returning `productItem`
      // meant `createResult.id` was always undefined, causing item creation
      // to fall into the "API returned OK but item ID missing" error branch.
      const response: GraphQLResponse<CreateProductItemResponse> = {
        data: {
          createProductItem: {
            code: API_RESPONSE_CODE.OK,
            id: newId
          }
        }
      };

      return response.data as T;
    }

    case "UpdateProductItem": {
      const flat = (variables as { input: UpdateProductItemInput }).input;
      const index = SampleProductItems.findIndex((item) => item.id === flat.id);

      if (index === -1) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.NOT_FOUND
        });
        throw new Error("Product item not found");
      }

      const cur = { ...SampleProductItems[index] };
      if (flat.variationName !== undefined)
        cur.variationName = flat.variationName;
      if (flat.lotNumber !== undefined) cur.lotNumber = flat.lotNumber;
      if (flat.purchasePrice !== undefined)
        cur.purchasePrice = flat.purchasePrice;
      if (flat.price !== undefined) {
        cur.salesPrice = flat.price;
        cur.price = flat.price;
      }
      if (flat.minSalesPrice !== undefined)
        cur.minSalesPrice = flat.minSalesPrice;
      if (flat.weight !== undefined) cur.weight = flat.weight;
      if (flat.height !== undefined) cur.height = flat.height;
      if (flat.width !== undefined) cur.width = flat.width;
      if (flat.thickness !== undefined) cur.thickness = flat.thickness;
      if (flat.color !== undefined) cur.color = flat.color;
      if (flat.material !== undefined) cur.material = flat.material;
      if (flat.packagingType !== undefined)
        cur.packagingType = flat.packagingType;
      if (flat.packSize !== undefined) cur.packSize = flat.packSize;
      cur.updatedAt = new Date().toISOString();
      SampleProductItems[index] = cur;

      const response: GraphQLResponse<UpdateProductItemResponse> = {
        data: {
          updateProductItem: {
            code: API_RESPONSE_CODE.OK,
            id: cur.id
          }
        }
      };

      return response.data as T;
    }

    case "DeleteProductItem": {
      const input = (variables as { input: DeleteProductItemRequest }).input;

      // Find productItem in mock data store
      const index = SampleProductItems.findIndex(
        (item) => item.id === input.id
      );

      if (index === -1) {
        setAlert({
          severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
          code: ALERT_BANNER_CODE.NOT_FOUND
        });
        throw new Error("Product item not found");
      }

      // Remove productItem from mock data store
      SampleProductItems.splice(index, 1);

      const response: GraphQLResponse<DeleteProductItemResponse> = {
        data: {
          deleteProductItem: {
            code: API_RESPONSE_CODE.OK
          }
        }
      };

      return response.data as T;
    }

    default:
      throw new Error(`Unknown operation: ${operationName}`);
  }
};
