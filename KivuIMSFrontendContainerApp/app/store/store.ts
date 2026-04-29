import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./slices/userSlice";
import registrationSlice from "./slices/registrationSlice";
import profileSlice from "./slices/profileSlice";
// Product/Category/Order slices removed - now handled by MFEs
import dashboardSlice from "./slices/dashboardSlice";
import employeeSlice from "./slices/employeeSlice";
import storeSlice from "./slices/storeSlice";
import customerSlice from "./slices/customerSlice";
import supplierSlice from "./slices/supplierSlice";
import companySlice from "./slices/companySlice";

export const store = configureStore({
  reducer: {
    user: userSlice,
    registration: registrationSlice,
    profile: profileSlice,
    // Product/Category/Order slices removed - now handled by MFEs
    dashboard: dashboardSlice,
    employees: employeeSlice,
    store: storeSlice,
    customers: customerSlice,
    suppliers: supplierSlice,
    company: companySlice
  }
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
