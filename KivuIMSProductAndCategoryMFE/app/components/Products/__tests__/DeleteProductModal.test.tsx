// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factory isolation
  const React = require("react");
  return {
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    PAGE_PORTAL_INVENTORY_PRODUCT: "inventory/product",
    PORTAL_PREFIX: "portal",
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    AlertBannerContext: React.createContext({ setAlert: jest.fn() }),
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    })
  };
});

const mockDeleteMutateAsync = jest.fn().mockResolvedValue(true);

jest.mock("../../../hooks/api/useProduct", () => ({
  useDeleteProduct: () => ({
    mutateAsync: mockDeleteMutateAsync,
    isPending: false
  })
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import DeleteProductModal from "../DeleteProductModal";
import { Product } from "../types/products";

const mockProduct: Product = {
  id: "PROD-001",
  name: "Test Product",
  description: "Test Description",
  sellingMode: "WHOLESALE",
  unit: "UNIT",
  categoryId: "CAT-001",
  companyId: "COMP-001",
  storeId: "STORE-001",
  createdAt: "2024-01-01",
  updatedAt: "2024-01-01"
};

describe("DeleteProductModal", () => {
  const mockOnClose = jest.fn();
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
  });

  const renderWithProviders = (ui: React.ReactElement) =>
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>{ui}</MemoryRouter>
      </QueryClientProvider>
    );

  beforeEach(() => {
    jest.clearAllMocks();
    mockDeleteMutateAsync.mockResolvedValue(true);
  });

  it("renders nothing when closed", () => {
    renderWithProviders(
      <DeleteProductModal
        open={false}
        onClose={mockOnClose}
        product={mockProduct}
      />
    );

    expect(
      screen.queryByText(/do you really want to delete/i)
    ).not.toBeInTheDocument();
  });

  it("renders modal when open", () => {
    renderWithProviders(
      <DeleteProductModal
        open={true}
        onClose={mockOnClose}
        product={mockProduct}
      />
    );

    expect(
      screen.getByText(/do you really want to delete this product/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/every product item must be sold or removed/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/this action cannot be undone/i)
    ).toBeInTheDocument();
  });

  it("calls onClose when No button is clicked", () => {
    renderWithProviders(
      <DeleteProductModal
        open={true}
        onClose={mockOnClose}
        product={mockProduct}
      />
    );

    const noButton = screen.getByRole("button", { name: /no/i });
    fireEvent.click(noButton);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("calls handleDelete and onClose when Yes button is clicked", async () => {
    renderWithProviders(
      <DeleteProductModal
        open={true}
        onClose={mockOnClose}
        product={mockProduct}
      />
    );

    const yesButton = screen.getByRole("button", { name: /yes/i });
    fireEvent.click(yesButton);

    await waitFor(() => {
      expect(mockDeleteMutateAsync).toHaveBeenCalledWith({
        id: mockProduct.id
      });
    });
    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  it("matches snapshot", () => {
    const { asFragment } = renderWithProviders(
      <DeleteProductModal
        open={true}
        onClose={mockOnClose}
        product={mockProduct}
      />
    );

    expect(asFragment()).toMatchSnapshot();
  });
});
