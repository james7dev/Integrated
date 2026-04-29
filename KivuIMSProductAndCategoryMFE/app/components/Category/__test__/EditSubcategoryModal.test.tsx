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
  useUpdateCategory: jest.fn()
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { useUpdateCategory } from "../../../hooks/api/useCategory";
import EditSubcategoryModal from "../EditSubcategoryModal";
import { CATEGORY_STATUS } from "../enums/categoryEnums";
import { Category } from "../types/categoryTypes";

const theme = createTheme();
const mockOnClose = jest.fn();
const mockOnSuccess = jest.fn();
const mockMutateAsync = jest.fn();

const mockSubcategory: Category = {
  id: "sub1",
  name: "Phones",
  description: "Mobile phones",
  path: "Electronics/Phones",
  depth: 1,
  status: CATEGORY_STATUS.ACTIVE,
  companyId: "comp1",
  createdBy: "admin",
  createdAt: "2025-01-02T00:00:00Z",
  parentId: "cat1"
};

const mockParentCategory: Category = {
  id: "cat1",
  name: "Electronics",
  description: "All electronics",
  path: "Electronics",
  depth: 0,
  status: CATEGORY_STATUS.ACTIVE,
  companyId: "comp1",
  createdBy: "admin",
  createdAt: "2025-01-01T00:00:00Z"
};

// Renders with parentCategory (default)
const renderModal = (open = true) =>
  render(
    <ThemeProvider theme={theme}>
      <EditSubcategoryModal
        open={open}
        onClose={mockOnClose}
        subcategory={mockSubcategory}
        parentCategory={mockParentCategory}
        onSuccess={mockOnSuccess}
      />
    </ThemeProvider>
  );

// Renders without parentCategory — never passes the prop at all
const renderWithoutParent = (open = true) =>
  render(
    <ThemeProvider theme={theme}>
      <EditSubcategoryModal
        open={open}
        onClose={mockOnClose}
        subcategory={mockSubcategory}
        onSuccess={mockOnSuccess}
      />
    </ThemeProvider>
  );

describe("EditSubcategoryModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useUpdateCategory as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: false
    });
  });

  it("renders correctly and matches snapshot", () => {
    const { asFragment } = renderModal();
    expect(asFragment()).toMatchSnapshot();
  });

  it("renders modal title", () => {
    renderModal();
    expect(
      screen.getByRole("heading", { name: "Edit Subcategory" })
    ).toBeInTheDocument();
  });

  it("renders parent category name in caption", () => {
    renderModal();
    expect(screen.getByText(/Parent:.*Electronics/i)).toBeInTheDocument();
  });

  it("does not render parent info when parentCategory is not provided", () => {
    renderWithoutParent();
    expect(screen.queryByText(/Parent:/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Editing:/i)).not.toBeInTheDocument();
  });

  it("renders info banner with subcategory details when parentCategory provided", () => {
    renderModal();
    expect(screen.getByText(/Editing:.*Phones/i)).toBeInTheDocument();
    expect(screen.getByText(/Path:.*Electronics\/Phones/i)).toBeInTheDocument();
    expect(screen.getByText(/Depth:.*Level 1/i)).toBeInTheDocument();
  });

  it("renders warning alert about hierarchy change when parentCategory provided", () => {
    renderModal();
    expect(
      screen.getByText(
        /Changing the parent category will move this subcategory/i
      )
    ).toBeInTheDocument();
  });

  it("does not render warning alert when parentCategory is not provided", () => {
    renderWithoutParent();
    expect(
      screen.queryByText(/Changing the parent category/i)
    ).not.toBeInTheDocument();
  });

  it("renders Subcategory Name field pre-filled with subcategory name", () => {
    renderModal();
    expect(screen.getByDisplayValue("Phones")).toBeInTheDocument();
  });

  it("renders Description field pre-filled with subcategory description", () => {
    renderModal();
    expect(screen.getByDisplayValue("Mobile phones")).toBeInTheDocument();
  });

  it("renders Save Changes and Cancel buttons", () => {
    renderModal();
    expect(
      screen.getByRole("button", { name: /Save Changes/i })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Cancel/i })).toBeInTheDocument();
  });

  it("calls onClose when Cancel button is clicked", () => {
    renderModal();
    fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when close icon is clicked", () => {
    renderModal();
    const closeIcon = screen
      .getAllByRole("button")
      .find((btn) => btn.querySelector('[data-testid="CloseIcon"]'));
    expect(closeIcon).toBeDefined();
    fireEvent.click(closeIcon!);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("shows validation error when name is cleared", async () => {
    renderModal();
    const nameInput = screen.getByLabelText(/Subcategory Name/i);
    fireEvent.change(nameInput, { target: { value: "x" } });
    fireEvent.change(nameInput, { target: { value: "" } });
    await waitFor(() => {
      expect(
        screen.getByText(/Subcategory name is required/i)
      ).toBeInTheDocument();
    });
  });

  it("calls mutateAsync, onSuccess, and onClose on successful submit", async () => {
    mockMutateAsync.mockResolvedValue({});
    renderModal();
    fireEvent.click(screen.getByRole("button", { name: /Save Changes/i }));
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        id: "sub1",
        name: "Phones",
        description: "Mobile phones",
        parentId: "cat1",
        status: CATEGORY_STATUS.ACTIVE
      });
      expect(mockOnSuccess).toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it("handles API failure gracefully without closing", async () => {
    mockMutateAsync.mockRejectedValue(new Error("API error"));
    renderModal();
    fireEvent.click(screen.getByRole("button", { name: /Save Changes/i }));
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalled();
      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  it("renders nothing when modal is closed", () => {
    renderModal(false);
    expect(
      screen.queryByRole("heading", { name: "Edit Subcategory" })
    ).not.toBeInTheDocument();
  });
});
