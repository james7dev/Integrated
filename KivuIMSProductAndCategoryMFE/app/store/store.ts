import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./slices/userSlice";
import productSlice from "./slices/productSlice";
import productItemSlice from "./slices/productItemSlice";
import categorySlice from "./slices/categorySlice";
import supplierSlice from "./slices/supplierSlice";

/**
 * ProductAndCategoryMFE Store
 *
 * Note: In production, this MFE will consume the Container's shared store.
 * This local store is for development/testing when running the MFE standalone.
 */
export const store = configureStore({
  reducer: {
    user: userSlice,
    products: productSlice,
    productItems: productItemSlice,
    categories: categorySlice,
    suppliers: supplierSlice
  }
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
