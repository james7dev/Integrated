// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

// Mock AddProductModal
jest.mock("../AddProductModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean; onClose: () => void }) =>
    open ? <div data-testid="add-product-modal">Add Product Modal</div> : null
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import NoProductListFound from "../NoProductListFound";

// Create a mock store
const createMockStore = (initialState = {}) => {
  return configureStore({
    reducer: {
      user: (state = { userDetails: null }) => state
    },
    preloadedState: initialState
  });
};

// Helper function to render with Redux
const renderWithRedux = (component: React.ReactElement, initialState = {}) => {
  const store = createMockStore(initialState);
  return {
    ...render(<Provider store={store}>{component}</Provider>),
    store
  };
};

describe("NoProductListFound", () => {
  it("renders the no products found message", () => {
    renderWithRedux(<NoProductListFound />);

    expect(screen.getByText(/no products found/i)).toBeInTheDocument();
    expect(
      screen.getByText(/it looks like there are no products/i)
    ).toBeInTheDocument();
  });

  it("opens AddProductModal when Add New Product button is clicked", () => {
    renderWithRedux(<NoProductListFound />);

    const addButton = screen.getByRole("button", { name: /add new product/i });
    fireEvent.click(addButton);

    expect(screen.getByTestId("add-product-modal")).toBeInTheDocument();
  });

  it("matches snapshot", () => {
    const { asFragment } = renderWithRedux(<NoProductListFound />);
    expect(asFragment()).toMatchSnapshot();
  });
});
