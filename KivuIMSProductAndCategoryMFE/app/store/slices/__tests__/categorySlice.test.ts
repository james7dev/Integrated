import { configureStore } from "@reduxjs/toolkit";
import categoryReducer, {
  setCategoryList,
  setCategoryDetail,
  resetCategoryDetail,
  resetCategoryList
} from "../categorySlice";
import { Category } from "../../../components/Category/types/categoryTypes";

describe("categorySlice", () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        categories: categoryReducer
      }
    });
  });

  it("should have initial state", () => {
    const state = store.getState().categories;
    expect(state).toHaveProperty("categoryList");
    expect(Array.isArray(state.categoryList)).toBe(true);
    // categoryDetail is optional, so it may be undefined
    expect(
      state.categoryDetail === undefined ||
        typeof state.categoryDetail === "object"
    ).toBe(true);
  });

  it("should set category list", () => {
    const mockCategories: Category[] = [
      {
        id: "CAT-001",
        name: "Test Category",
        description: "Test Description",
        parentId: null,
        companyId: "COMP-001",
        storeId: "STORE-001",
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01"
      }
    ];

    store.dispatch(setCategoryList(mockCategories));
    const state = store.getState().categories;

    expect(state.categoryList).toEqual(mockCategories);
  });

  it("should reset category list", () => {
    const mockCategories: Category[] = [
      {
        id: "CAT-001",
        name: "Test Category",
        description: "Test Description",
        parentId: null,
        companyId: "COMP-001",
        storeId: "STORE-001",
        createdAt: "2024-01-01",
        updatedAt: "2024-01-01"
      }
    ];

    const initialState = store.getState().categories;
    store.dispatch(setCategoryList(mockCategories));
    expect(store.getState().categories.categoryList).toEqual(mockCategories);

    store.dispatch(resetCategoryList());
    const state = store.getState().categories;

    expect(state.categoryList).toEqual(initialState.categoryList);
  });

  it("should set category detail", () => {
    const mockCategory: Category = {
      id: "CAT-001",
      name: "Test Category",
      description: "Test Description",
      parentId: null,
      companyId: "COMP-001",
      storeId: "STORE-001",
      createdAt: "2024-01-01",
      updatedAt: "2024-01-01"
    };

    store.dispatch(setCategoryDetail(mockCategory));
    const state = store.getState().categories;

    expect(state.categoryDetail).toEqual(mockCategory);
  });

  it("should reset category detail", () => {
    const mockCategory: Category = {
      id: "CAT-001",
      name: "Test Category",
      description: "Test Description",
      parentId: null,
      companyId: "COMP-001",
      storeId: "STORE-001",
      createdAt: "2024-01-01",
      updatedAt: "2024-01-01"
    };

    const initialState = store.getState().categories;
    store.dispatch(setCategoryDetail(mockCategory));
    expect(store.getState().categories.categoryDetail).toEqual(mockCategory);

    store.dispatch(resetCategoryDetail());
    const state = store.getState().categories;

    expect(state.categoryDetail).toEqual(initialState.categoryDetail);
  });
});
