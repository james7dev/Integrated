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
  useCreateCategory: jest.fn()
}));

jest.mock("react-redux", () => ({
  useSelector: jest.fn()
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { useSelector } from "react-redux";
import { useCreateCategory } from "../../../hooks/api/useCategory";
import AddSubcategoryModal from "../AddSubcategoryModal";

const theme = createTheme();

const mockParentCategory = {
  id: "parent1",
  name: "Electronics",
  path: "Electronics",
  depth: 0
};

const mockUserDetails = {
  id: "user1",
  companyId: "comp1"
};

const renderModal = (open = true, parentCategory = mockParentCategory) =>
  render(
    <ThemeProvider theme={theme}>
      <AddSubcategoryModal
        open={open}
        onClose={mockOnClose}
        parentCategory={parentCategory}
      />
    </ThemeProvider>
  );

const mockOnClose = jest.fn();
const mockMutateAsync = jest.fn();

describe("AddSubcategoryModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useCreateCategory as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: false
    });
    (useSelector as jest.Mock).mockReturnValue(mockUserDetails);
  });

  it("renders correctly and matches snapshot", () => {
    const { asFragment } = renderModal();
    expect(asFragment()).toMatchSnapshot();
  });

  it("renders modal title and parent info", () => {
    renderModal();
    // "Add Subcategory" appears in both h5 and submit button — target heading specifically
    expect(
      screen.getByRole("heading", { name: "Add Subcategory" })
    ).toBeInTheDocument();
    expect(screen.getByText(/Parent:.*Electronics/i)).toBeInTheDocument();
  });

  it("renders parent category info banner", () => {
    renderModal();
    expect(screen.getByText(/Creating subcategory under/i)).toBeInTheDocument();
    expect(screen.getByText(/Path:.*Electronics/i)).toBeInTheDocument();
    expect(screen.getByText(/New depth:.*Level 1/i)).toBeInTheDocument();
  });

  it("does not render path when parentCategory.path is not provided", () => {
    renderModal(true, { id: "p1", name: "Electronics", depth: 0 });
    expect(screen.queryByText(/Path:/i)).not.toBeInTheDocument();
  });

  it("does not render depth chip when parentCategory.depth is undefined", () => {
    renderModal(true, { id: "p1", name: "Electronics", path: "Electronics" });
    expect(screen.queryByText(/New depth/i)).not.toBeInTheDocument();
  });

  it("renders Subcategory Name and Description fields", () => {
    renderModal();
    expect(screen.getByLabelText(/Subcategory Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Description/i)).toBeInTheDocument();
  });

  it("renders Add Subcategory and Cancel buttons", () => {
    renderModal();
    // Two elements with "Add Subcategory" text: header + submit button
    expect(screen.getAllByText("Add Subcategory").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /Cancel/i })).toBeInTheDocument();
  });

  it("calls onClose when Cancel button is clicked", () => {
    renderModal();
    fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when close icon is clicked", () => {
    renderModal();
    const closeButtons = screen.getAllByRole("button");
    // Close icon is the last button in the header area (first icon button)
    const closeIcon = closeButtons.find((btn) =>
      btn.querySelector('[data-testid="CloseIcon"]')
    );
    expect(closeIcon).toBeDefined();
    fireEvent.click(closeIcon!);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("shows validation error when name is submitted empty", async () => {
    renderModal();
    const nameInput = screen.getByLabelText(/Subcategory Name/i);
    // Type then clear to mark field as dirty/touched, triggering onChange validation
    fireEvent.change(nameInput, { target: { value: "x" } });
    fireEvent.change(nameInput, { target: { value: "" } });
    await waitFor(() => {
      expect(
        screen.getByText(/Subcategory name is required/i)
      ).toBeInTheDocument();
    });
  });

  it("calls mutateAsync and onClose on successful submit", async () => {
    mockMutateAsync.mockResolvedValue({});
    renderModal();
    fireEvent.change(screen.getByLabelText(/Subcategory Name/i), {
      target: { value: "Phones" }
    });
    // Click the submit LoadingButton
    const submitButtons = screen.getAllByText("Add Subcategory");
    // The button inside the footer area is the submit one
    fireEvent.click(submitButtons[submitButtons.length - 1]);
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  it("handles API failure gracefully without closing", async () => {
    mockMutateAsync.mockRejectedValue(new Error("API error"));
    renderModal();
    fireEvent.change(screen.getByLabelText(/Subcategory Name/i), {
      target: { value: "Phones" }
    });
    const submitButtons = screen.getAllByText("Add Subcategory");
    fireEvent.click(submitButtons[submitButtons.length - 1]);
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalled();
      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  it("renders nothing when modal is closed", () => {
    renderModal(false);
    expect(screen.queryByText("Add Subcategory")).not.toBeInTheDocument();
  });
});
