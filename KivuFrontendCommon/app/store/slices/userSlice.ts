import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import { User as Employee } from "../../types";

export interface UserState {
  userDetails?: Employee;
}

export const initialUserState: UserState = {};

export const userSlice = createSlice({
  name: "userSlice",
  initialState: initialUserState,
  reducers: {
    setUserDetails: (state, action: PayloadAction<Employee>) => {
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
