import storeReducer, { setStoreList, initialStoreState } from "../storeSlice";
import { CompanyStore } from "../../../types/store";

describe("storeSlice", () => {
  it("should return the initial state", () => {
    expect(storeReducer(undefined, { type: "unknown" })).toEqual(
      initialStoreState
    );
  });

  it("should handle setStoreList", () => {
    const mockStoreList = [
      {
        id: "store-1",
        name: "Store 1",
        description: "Test store"
      }
    ] as unknown as CompanyStore[];

    const nextState = storeReducer(
      initialStoreState,
      setStoreList(mockStoreList)
    );
    expect(nextState.storeList).toEqual(mockStoreList);
  });
});
