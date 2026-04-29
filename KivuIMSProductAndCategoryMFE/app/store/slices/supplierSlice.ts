import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { Supplier } from "../../types/supplier";

export interface SupplierState {
  supplierList: Supplier[];
}

export const initialSupplierState: SupplierState = {
  supplierList: []
};

export const supplierSlice = createSlice({
  name: "suppliers",
  initialState: initialSupplierState,
  reducers: {
    setSupplierList: (state, action: PayloadAction<Supplier[]>) => {
      state.supplierList = action.payload;
    },
    addSupplier: (state, action: PayloadAction<Supplier>) => {
      if (state.supplierList.some((s) => s.id === action.payload.id)) {
        return;
      }
      state.supplierList = [...state.supplierList, action.payload];
    },
    resetSupplierList: (state) => {
      state.supplierList = initialSupplierState.supplierList;
    }
  }
});

export const { setSupplierList, addSupplier, resetSupplierList } =
  supplierSlice.actions;
export default supplierSlice.reducer;
