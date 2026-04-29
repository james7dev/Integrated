/* eslint-disable @typescript-eslint/no-explicit-any */
import storeReducer, {
  setStoreList,
  clearStoreList,
  StoreState
} from "../storeSlice";

describe("storeSlice", () => {
  const initialState: StoreState = {
    storeList: []
  };

  const mockStores = [
    { id: "store-1", name: "Store 1", address: "123 Test St" },
    { id: "store-2", name: "Store 2", address: "456 Test Ave" }
  ];

  describe("setStoreList", () => {
    it("should set store list", () => {
      const nextState = storeReducer(
        initialState,
        setStoreList(mockStores as any)
      );
      expect(nextState.storeList).toEqual(mockStores);
    });

    it("should replace existing store list", () => {
      const stateWithStores = { storeList: mockStores as any };
      const newStores = [{ id: "store-3", name: "Store 3" }];
      const nextState = storeReducer(
        stateWithStores,
        setStoreList(newStores as any)
      );
      expect(nextState.storeList).toEqual(newStores);
    });
  });

  describe("clearStoreList", () => {
    it("should clear store list", () => {
      const stateWithStores = { storeList: mockStores as any };
      const nextState = storeReducer(stateWithStores, clearStoreList());
      expect(nextState.storeList).toEqual([]);
    });

    it("should handle empty initial state", () => {
      const nextState = storeReducer(initialState, clearStoreList());
      expect(nextState.storeList).toEqual([]);
    });
  });
});
