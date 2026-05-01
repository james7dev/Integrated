import supplierReducer, {
  setSupplierList,
  initialSupplierState
} from "../supplier";
import { Supplier } from "../../../types/supplier";

describe("supplierSlice", () => {
  it("should return the initial state", () => {
    expect(supplierReducer(undefined, { type: "unknown" })).toEqual(
      initialSupplierState
    );
  });

  it("should handle setSupplierList", () => {
    const mockSupplierList: Supplier[] = [
      {
        id: "sup-1",
        name: "Test Supplier",
        phone: "+250780000000"
      }
    ];

    const nextState = supplierReducer(
      initialSupplierState,
      setSupplierList(mockSupplierList)
    );
    expect(nextState.supplierList).toEqual(mockSupplierList);
  });
});
