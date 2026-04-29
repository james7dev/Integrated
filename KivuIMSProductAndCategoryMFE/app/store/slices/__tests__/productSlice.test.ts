import { configureStore } from "@reduxjs/toolkit";
import productReducer, {
  setProductList,
  resetProductList,
  addProductList,
  setProductDetail,
  resetProductDetail
} from "../productSlice";
import { Product } from "../../../components/Products/types/products";

describe("productSlice", () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        products: productReducer
      }
    });
  });

  it("should have initial state", () => {
    const state = store.getState().products;
    expect(state).toHaveProperty("productList");
    expect(state).toHaveProperty("productDetail");
    expect(Array.isArray(state.productList)).toBe(true);
  });

  it("should set product list", () => {
    const mockProducts: Product[] = [
      {
        id: "PROD-001",
        name: "Test Product",
        description: "Test Description",
        sellingMode: "WHOLESALE",
        unit: "UNIT",
        categoryId: "CAT-001",
        companyId: "COMP-001",
        storeId: "STORE-001",
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01"
      }
    ];

    store.dispatch(setProductList(mockProducts));
    const state = store.getState().products;

    expect(state.productList).toEqual(mockProducts);
  });

  it("should reset product list", () => {
    const mockProducts: Product[] = [
      {
        id: "PROD-001",
        name: "Test Product",
        description: "Test Description",
        sellingMode: "WHOLESALE",
        unit: "UNIT",
        categoryId: "CAT-001",
        companyId: "COMP-001",
        storeId: "STORE-001",
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01"
      }
    ];

    const initialState = store.getState().products;
    store.dispatch(setProductList(mockProducts));
    expect(store.getState().products.productList).toEqual(mockProducts);

    store.dispatch(resetProductList());
    const state = store.getState().products;

    expect(state.productList).toEqual(initialState.productList);
  });

  it("should add product list", () => {
    const initialProducts: Product[] = [
      {
        id: "PROD-001",
        name: "Test Product 1",
        description: "Test Description",
        sellingMode: "WHOLESALE",
        unit: "UNIT",
        categoryId: "CAT-001",
        companyId: "COMP-001",
        storeId: "STORE-001",
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01"
      }
    ];

    const additionalProducts: Product[] = [
      {
        id: "PROD-002",
        name: "Test Product 2",
        description: "Test Description",
        sellingMode: "WHOLESALE",
        unit: "UNIT",
        categoryId: "CAT-001",
        companyId: "COMP-001",
        storeId: "STORE-001",
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01"
      }
    ];

    store.dispatch(setProductList(initialProducts));
    store.dispatch(addProductList(additionalProducts));
    const state = store.getState().products;

    expect(state.productList).toHaveLength(2);
    expect(state.productList[1].id).toBe("PROD-002");
  });

  it("should set product detail", () => {
    const mockProduct: Product = {
      id: "PROD-001",
      name: "Test Product",
      description: "Test Description",
      sellingMode: "WHOLESALE",
      unit: "UNIT",
      categoryId: "CAT-001",
      companyId: "COMP-001",
      storeId: "STORE-001",
      createdAt: "2024-01-01",
      updatedAt: "2024-01-01"
    };

    store.dispatch(setProductDetail(mockProduct));
    const state = store.getState().products;

    expect(state.productDetail).toEqual(mockProduct);
  });

  it("should reset product detail", () => {
    const mockProduct: Product = {
      id: "PROD-001",
      name: "Test Product",
      description: "Test Description",
      sellingMode: "WHOLESALE",
      unit: "UNIT",
      categoryId: "CAT-001",
      companyId: "COMP-001",
      storeId: "STORE-001",
      createdAt: "2024-01-01",
      updatedAt: "2024-01-01"
    };

    const initialState = store.getState().products;
    store.dispatch(setProductDetail(mockProduct));
    expect(store.getState().products.productDetail).toEqual(mockProduct);

    store.dispatch(resetProductDetail());
    const state = store.getState().products;

    expect(state.productDetail).toEqual(initialState.productDetail);
  });
});
