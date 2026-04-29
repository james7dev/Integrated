import type { PayloadAction } from "@reduxjs/toolkit";
import { createSlice } from "@reduxjs/toolkit";
import { Customer } from "../../Graphql/types/customer";

export interface CustomerState {
  customerList: Customer[];
  customerDetail?: Customer;
}

export const initialCustomerState: CustomerState = {
  customerList: []
};

export const customerSlice = createSlice({
  name: "customers",
  initialState: initialCustomerState,
  reducers: {
    setCustomerList: (state, action: PayloadAction<Customer[]>) => {
      state.customerList = action.payload;
    }
  }
});

export const { setCustomerList } = customerSlice.actions;

export default customerSlice.reducer;
