import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { User } from "@kivunova/kivufrontendcommon";

export interface UserDetails {
  id?: string;
  storeId?: string;
  companyId?: string;
  [key: string]: unknown;
}

export interface UserState {
  userDetails?: User;
}

export const initialUserState: UserState = {};

export const userSlice = createSlice({
  name: "user",
  initialState: initialUserState,
  reducers: {
    setUserDetails: (state, action: PayloadAction<User>) => {
      state.userDetails = action.payload;
    },
    resetUserDetails: (state) => {
      state.userDetails = initialUserState.userDetails;
    }
  }
});

// Action creators are generated for each case reducer function
export const { setUserDetails, resetUserDetails } = userSlice.actions;

export default userSlice.reducer;
