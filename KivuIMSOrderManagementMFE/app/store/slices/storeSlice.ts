import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Store } from "../../hooks/api/useStore";

export interface StoreState {
  storeList: Store[];
}

const initialState: StoreState = {
  storeList: []
};

export const storeSlice = createSlice({
  name: "store",
  initialState,
  reducers: {
    setStoreList: (state, action: PayloadAction<Store[]>) => {
      state.storeList = action.payload;
    },
    clearStoreList: (state) => {
      state.storeList = [];
    }
  }
});

export const { setStoreList, clearStoreList } = storeSlice.actions;
export default storeSlice.reducer;
