import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";
import { Supplier } from "../../types/supplier";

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
    }
  }
});

export const { setSupplierList } = supplierSlice.actions;

export default supplierSlice.reducer;
