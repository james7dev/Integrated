import { configureStore } from "@reduxjs/toolkit";
import userSlice from "./slices/userSlice";
import productSlice from "./slices/productSlice";
import purchaseOrderSlice from "./slices/purchaseOrderSlice";
import salesOrderSlice from "./slices/salesOrderSlice";
import invoiceSlice from "./slices/invoiceSlice";
import paymentSlice from "./slices/paymentSlice";
import receiptSlice from "./slices/receiptSlice";
import storeReducer from "./slices/storeSlice";
import companySlice from "./slices/companySlice";
import customerReducer from "./slices/customerSlice";

export const store = configureStore({
  reducer: {
    user: userSlice,
    company: companySlice,
    customers: customerReducer,
    products: productSlice,
    purchaseOrders: purchaseOrderSlice,
    salesOrders: salesOrderSlice,
    invoices: invoiceSlice,
    payments: paymentSlice,
    receipts: receiptSlice,
    store: storeReducer
  }
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {purchaseOrders: PurchaseOrderState, salesOrders: SalesOrderState, ...}
export type AppDispatch = typeof store.dispatch;
