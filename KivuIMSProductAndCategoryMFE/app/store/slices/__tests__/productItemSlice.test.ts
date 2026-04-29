import { configureStore } from "@reduxjs/toolkit";
import productItemReducer, {
  setProductItemList,
  setProductItemListWithTotal,
  setProductItemDetail,
  resetProductItemList,
  resetProductItemDetail,
  addProductItems,
  addProductItem,
  updateProductItem,
  removeProductItem,
  setCompanyAdminItemListStoreFilter
} from "../productItemSlice";
import { mockProductItem } from "../../../components/Products/__tests__/testData/mockProductItems";

describe("productItemSlice", () => {
  let store: ReturnType<typeof configureStore>;

  beforeEach(() => {
    store = configureStore({
      reducer: {
        productItems: productItemReducer
      }
    });
  });

  it("should have initial state", () => {
    const state = store.getState().productItems;
    expect(state).toHaveProperty("productItemList");
    expect(state).toHaveProperty("productItemDetail");
    expect(Array.isArray(state.productItemList)).toBe(true);
    expect(state.companyAdminItemListStoreIdByCompany).toEqual({});
  });

  it("sets and clears company admin item-list store filter by company", () => {
    store.dispatch(
      setCompanyAdminItemListStoreFilter({
        companyId: "COMP-A",
        storeId: "STORE-1"
      })
    );
    expect(
      store.getState().productItems.companyAdminItemListStoreIdByCompany[
        "COMP-A"
      ]
    ).toBe("STORE-1");

    store.dispatch(
      setCompanyAdminItemListStoreFilter({
        companyId: "COMP-A",
        storeId: null
      })
    );
    expect(
      store.getState().productItems.companyAdminItemListStoreIdByCompany[
        "COMP-A"
      ]
    ).toBeUndefined();
  });

  it("should set product item list", () => {
    const mockProductItems = [mockProductItem];

    store.dispatch(setProductItemList(mockProductItems));
    const state = store.getState().productItems;

    expect(state.productItemList).toEqual(mockProductItems);
  });

  it("should clear pagination when setting list without total", () => {
    store.dispatch(
      setProductItemListWithTotal({
        items: [mockProductItem],
        totalElements: 42,
        totalPages: 3,
        currentPage: 1,
        pageSize: 20
      })
    );
    expect(store.getState().productItems.productItemTotalElements).toBe(42);

    store.dispatch(setProductItemList([mockProductItem]));
    const state = store.getState().productItems;
    expect(state.productItemTotalElements).toBe(0);
    expect(state.productItemTotalPages).toBe(0);
    expect(state.productItemCurrentPage).toBe(0);
    expect(state.productItemPageSize).toBe(20);
  });

  it("should set product item list with total and pagination", () => {
    store.dispatch(
      setProductItemListWithTotal({
        items: [mockProductItem],
        totalElements: 100,
        totalPages: 5,
        currentPage: 2,
        pageSize: 20
      })
    );
    const state = store.getState().productItems;

    expect(state.productItemList).toEqual([mockProductItem]);
    expect(state.productItemTotalElements).toBe(100);
    expect(state.productItemTotalPages).toBe(5);
    expect(state.productItemCurrentPage).toBe(2);
    expect(state.productItemPageSize).toBe(20);
  });

  it("should reset product item list", () => {
    const mockProductItems = [mockProductItem];

    const initialState = store.getState().productItems;
    store.dispatch(setProductItemList(mockProductItems));
    expect(store.getState().productItems.productItemList).toEqual(
      mockProductItems
    );

    store.dispatch(resetProductItemList());
    const state = store.getState().productItems;

    expect(state.productItemList).toEqual(initialState.productItemList);
    expect(state.productItemTotalElements).toBe(
      initialState.productItemTotalElements
    );
    expect(state.productItemTotalPages).toBe(
      initialState.productItemTotalPages
    );
    expect(state.productItemCurrentPage).toBe(
      initialState.productItemCurrentPage
    );
    expect(state.productItemPageSize).toBe(initialState.productItemPageSize);
  });

  it("should set product item detail", () => {
    store.dispatch(setProductItemDetail(mockProductItem));
    const state = store.getState().productItems;

    expect(state.productItemDetail).toEqual(mockProductItem);
  });

  it("should reset product item detail", () => {
    const initialState = store.getState().productItems;
    store.dispatch(setProductItemDetail(mockProductItem));
    expect(store.getState().productItems.productItemDetail).toEqual(
      mockProductItem
    );

    store.dispatch(resetProductItemDetail());
    const state = store.getState().productItems;

    expect(state.productItemDetail).toEqual(initialState.productItemDetail);
  });

  it("should add product items", () => {
    const initialLength = store.getState().productItems.productItemList.length;
    const newItems = [
      { ...mockProductItem, id: "ITEM-002" },
      { ...mockProductItem, id: "ITEM-003" }
    ];

    store.dispatch(addProductItems(newItems));
    const state = store.getState().productItems;

    expect(state.productItemList.length).toBe(initialLength + 2);
  });

  it("should add single product item", () => {
    const initialLength = store.getState().productItems.productItemList.length;
    const newItem = { ...mockProductItem, id: "ITEM-004" };

    store.dispatch(addProductItem(newItem));
    const state = store.getState().productItems;

    expect(state.productItemList.length).toBe(initialLength + 1);
    expect(state.productItemList[state.productItemList.length - 1].id).toBe(
      "ITEM-004"
    );
  });

  it("should update product item", () => {
    store.dispatch(addProductItem(mockProductItem));
    const updatedItem = { ...mockProductItem, purchasePrice: 200 };

    store.dispatch(updateProductItem(updatedItem));
    const state = store.getState().productItems;

    const updated = state.productItemList.find(
      (item) => item.id === mockProductItem.id
    );
    expect(updated?.purchasePrice).toBe(200);
  });

  it("should update product item detail if matched", () => {
    store.dispatch(setProductItemDetail(mockProductItem));
    const updatedItem = { ...mockProductItem, purchasePrice: 999 };

    store.dispatch(updateProductItem(updatedItem));
    const state = store.getState().productItems;

    expect(state.productItemDetail?.purchasePrice).toBe(999);
  });

  it("should remove product item", () => {
    const uniqueItem = { ...mockProductItem, id: "ITEM-UNIQUE-999" };
    const initialLength = store.getState().productItems.productItemList.length;
    store.dispatch(addProductItem(uniqueItem));
    const lengthAfterAdd = store.getState().productItems.productItemList.length;
    expect(lengthAfterAdd).toBe(initialLength + 1);

    store.dispatch(removeProductItem(uniqueItem.id));
    const state = store.getState().productItems;

    expect(state.productItemList.length).toBe(initialLength);
    expect(
      state.productItemList.find((item) => item.id === uniqueItem.id)
    ).toBeUndefined();
  });

  it("should clear product item detail when removed item matches", () => {
    store.dispatch(setProductItemDetail(mockProductItem));
    store.dispatch(removeProductItem(mockProductItem.id));
    const state = store.getState().productItems;

    expect(state.productItemDetail).toBeUndefined();
  });
});
