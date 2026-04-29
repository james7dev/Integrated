import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { BrowserRouter } from "react-router-dom";
import StoreSuppliersTab from "../StoreSuppliersTab";
import supplierReducer from "../../../../store/slices/supplierSlice";

// Mock SupplierList component
jest.mock("../../../Suppliers/SupplierList", () => ({
  __esModule: true,
  default: ({ contextStoreId }: { contextStoreId?: string }) => (
    <div data-testid="supplier-list">
      Supplier List{contextStoreId ? ` ${contextStoreId}` : ""}
    </div>
  )
}));

const makeStore = () =>
  configureStore({
    reducer: {
      suppliers: supplierReducer
    },
    preloadedState: {
      suppliers: {
        supplierList: []
      }
    }
  });

const renderStoreSuppliersTab = () => {
  const store = makeStore();
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <StoreSuppliersTab storeId="store-123" />
      </BrowserRouter>
    </Provider>
  );
};

describe("StoreSuppliersTab", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders SupplierList component", () => {
    renderStoreSuppliersTab();

    expect(screen.getByTestId("supplier-list")).toBeInTheDocument();
  });

  it("passes storeId as contextStoreId to SupplierList", () => {
    renderStoreSuppliersTab();

    expect(screen.getByText("Supplier List store-123")).toBeInTheDocument();
  });
});
