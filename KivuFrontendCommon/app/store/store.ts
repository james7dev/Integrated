import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./slices/userSlice";
import supplierSlice from "./slices/supplier";
import storeReducer from "./slices/storeSlice";

export const store = configureStore({
  reducer: {
    user: userSlice,
    supplier: supplierSlice,
    store: storeReducer
  }
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
