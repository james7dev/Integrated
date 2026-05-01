import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";
import { CompanyStore } from "../../types/store";
import { User } from "../../types";

export interface StoreState {
  storeList: CompanyStore[];
  storeDetails?: CompanyStore;
  storeUsers: User[];
  storeSuppliers: string[]; // supplierIds
}

export const initialStoreState: StoreState = {
  storeList: [],
  storeUsers: [],
  storeSuppliers: []
};

export const storeSlice = createSlice({
  name: "storeSlice",
  initialState: initialStoreState,
  reducers: {
    // ----------------- Store List -----------------
    setStoreList: (state, action: PayloadAction<CompanyStore[]>) => {
      state.storeList = action.payload;
    }
  }
});

// ----------------- Action creators -----------------
export const { setStoreList } = storeSlice.actions;

export default storeSlice.reducer;
