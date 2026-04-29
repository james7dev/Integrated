// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback
  })
}));

jest.mock("../../../hooks/api/useCategory", () => ({
  useDeleteCategory: jest.fn()
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { useDeleteCategory } from "../../../hooks/api/useCategory";
import DeleteSubcategoryModal from "../DeleteSubcategoryModal";
import { CATEGORY_STATUS } from "../enums/categoryEnums";
import { Category } from "../types/categoryTypes";

const theme = createTheme();
const mockOnClose = jest.fn();
const mockMutateAsync = jest.fn();

const mockSubcategory: Category = {
  id: "sub1",
  name: "Phones",
  path: "Electronics/Phones",
  depth: 1,
  status: CATEGORY_STATUS.ACTIVE,
  companyId: "comp1",
  createdBy: "admin",
  createdAt: "2025-01-02T00:00:00Z",
  parentId: "cat1",
  productCount: 0
};

const mockParentCategory: Category = {
  id: "cat1",
  name: "Electronics",
  path: "Electronics",
  depth: 0,
  status: CATEGORY_STATUS.ACTIVE,
  companyId: "comp1",
  createdBy: "admin",
  createdAt: "2025-01-01T00:00:00Z"
};

// Renders with parentCategory
const renderModal = (subcategory: Category = mockSubcategory, open = true) =>
  render(
    <ThemeProvider theme={theme}>
      <DeleteSubcategoryModal
        open={open}
        onClose={mockOnClose}
        subcategory={subcategory}
        parentCategory={mockParentCategory}
      />
    </ThemeProvider>
  );

// Renders without parentCategory
const renderWithoutParent = (subcategory: Category = mockSubcategory) =>
  render(
    <ThemeProvider theme={theme}>
      <DeleteSubcategoryModal
        open={true}
        onClose={mockOnClose}
        subcategory={subcategory}
      />
    </ThemeProvider>
  );

describe("DeleteSubcategoryModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useDeleteCategory as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: false
    });
  });

  it("renders correctly and matches snapshot", () => {
    const { asFragment } = renderModal();
    expect(asFragment()).toMatchSnapshot();
  });

  it("renders title, subcategory name and path", () => {
    renderModal();
    expect(screen.getByText("Delete Subcategory")).toBeInTheDocument();
    expect(screen.getByText("Phones")).toBeInTheDocument();
    expect(screen.getByText(/Path:.*Electronics\/Phones/i)).toBeInTheDocument();
  });

  it("renders depth chip when depth is defined", () => {
    renderModal();
    expect(screen.getByText("L1")).toBeInTheDocument();
  });

  it("renders parent category name when parentCategory is provided", () => {
    renderModal();
    expect(screen.getByText(/Parent:.*Electronics/i)).toBeInTheDocument();
  });

  it("does not render parent info when parentCategory is not provided", () => {
    renderWithoutParent();
    expect(screen.queryByText(/Parent:/i)).not.toBeInTheDocument();
  });

  it("does not render path when subcategory.path is absent", () => {
    renderModal({ ...mockSubcategory, path: undefined });
    expect(screen.queryByText(/Path:/i)).not.toBeInTheDocument();
  });

  it("renders safe delete message when no products or children", () => {
    renderModal();
    expect(
      screen.getByText(/Are you sure you want to delete this subcategory/i)
    ).toBeInTheDocument();
  });

  it("renders product warning when subcategory has products", () => {
    renderModal({ ...mockSubcategory, productCount: 3 });
    expect(screen.getByText(/This subcategory contains/i)).toBeInTheDocument();
    expect(screen.getByText(/3/)).toBeInTheDocument();
    expect(
      screen.getByText(
        /This action cannot be undone and will permanently delete all associated data/i
      )
    ).toBeInTheDocument();
  });

  it("renders children warning when subcategory has children", () => {
    renderModal({
      ...mockSubcategory,
      children: [{ ...mockSubcategory, id: "child1", name: "Child" }]
    });
    expect(screen.getByText(/This subcategory has/i)).toBeInTheDocument();
    expect(screen.getByText(/child categories/i)).toBeInTheDocument();
    expect(
      screen.getByText(
        /This action cannot be undone and will permanently delete all associated data/i
      )
    ).toBeInTheDocument();
  });

  it("renders both warnings when subcategory has products and children", () => {
    renderModal({
      ...mockSubcategory,
      productCount: 2,
      children: [{ ...mockSubcategory, id: "child1", name: "Child" }]
    });
    expect(screen.getByText(/This subcategory contains/i)).toBeInTheDocument();
    expect(screen.getByText(/This subcategory has/i)).toBeInTheDocument();
  });

  it("renders Cancel and Delete buttons", () => {
    renderModal();
    expect(screen.getByRole("button", { name: /Cancel/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Delete/i })).toBeInTheDocument();
  });

  it("calls onClose when Cancel button is clicked", () => {
    renderModal();
    fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("calls mutateAsync and onClose when Delete button is clicked", async () => {
    mockMutateAsync.mockResolvedValue({});
    renderModal();
    fireEvent.click(screen.getByRole("button", { name: /Delete/i }));
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({ id: "sub1" });
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  it("handles API failure gracefully without closing", async () => {
    mockMutateAsync.mockRejectedValue(new Error("API error"));
    renderModal();
    fireEvent.click(screen.getByRole("button", { name: /Delete/i }));
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalled();
      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  it("renders nothing when modal is closed", () => {
    renderModal(mockSubcategory, false);
    expect(screen.queryByText("Delete Subcategory")).not.toBeInTheDocument();
  });
});
