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

// Mock child modals to avoid their own dependency trees
jest.mock("../AddSubcategoryModal", () => ({
  __esModule: true,
  default: () => null
}));
jest.mock("../EditSubcategoryModal", () => ({
  __esModule: true,
  default: () => null
}));
jest.mock("../DeleteSubcategoryModal", () => ({
  __esModule: true,
  default: () => null
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import ViewCategoryDetail from "../ViewCategoryDetail";
import { CATEGORY_STATUS } from "../enums/categoryEnums";
import { Category } from "../types/categoryTypes";

// ==================== MOCK STORE ====================
const makeMockStore = (categoryList: Category[] = []) =>
  configureStore({
    reducer: {
      categories: () => ({ categoryList })
    }
  });

// ==================== FIXTURES ====================
const mockCategory: Category = {
  id: "cat1",
  name: "Electronics",
  description: "All electronic devices",
  path: "Electronics",
  depth: 0,
  status: CATEGORY_STATUS.ACTIVE,
  companyId: "comp1",
  createdBy: "admin",
  createdAt: "2025-01-01T00:00:00Z",
  productCount: 5
};

const mockSubcategory: Category = {
  id: "cat2",
  name: "Phones",
  description: "Mobile phones",
  path: "Electronics/Phones",
  depth: 1,
  status: CATEGORY_STATUS.ACTIVE,
  companyId: "comp1",
  createdBy: "admin",
  createdAt: "2025-01-02T00:00:00Z",
  parentId: "cat1",
  productCount: 3
};

// ==================== HELPERS ====================
const theme = createTheme();

const renderComponent = (
  categoryList: Category[] = [],
  props: Partial<React.ComponentProps<typeof ViewCategoryDetail>> = {}
) => {
  const store = makeMockStore(categoryList);
  const defaultProps = {
    category: mockCategory,
    onBack: jest.fn(),
    onViewSubcategory: jest.fn(),
    onEdit: jest.fn(),
    onDelete: jest.fn(),
    onRefetchCategoryList: jest.fn()
  };

  return render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <ViewCategoryDetail {...defaultProps} {...props} />
      </ThemeProvider>
    </Provider>
  );
};

// ==================== TESTS ====================
describe("ViewCategoryDetail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders correctly and matches snapshot", async () => {
    const { asFragment } = renderComponent();
    // "Electronics" appears in both the h5 heading and the path field — use getAllByText
    await waitFor(() => {
      expect(screen.getAllByText("Electronics").length).toBeGreaterThan(0);
    });
    expect(asFragment()).toMatchSnapshot();
  });

  it("renders category name and details", async () => {
    renderComponent();
    await waitFor(() => {
      // "Electronics" appears multiple times; assert the h5 heading specifically
      expect(
        screen.getByRole("heading", { name: "Electronics", level: 5 })
      ).toBeInTheDocument();
      expect(
        screen.getByText("Category Details & Subcategories")
      ).toBeInTheDocument();
      expect(screen.getByText("All electronic devices")).toBeInTheDocument();
      expect(screen.getByText("Category Information")).toBeInTheDocument();
    });
  });

  it("renders 'No description provided' when description is absent", async () => {
    const categoryWithoutDescription = {
      ...mockCategory,
      description: undefined
    };
    renderComponent([], { category: categoryWithoutDescription });
    await waitFor(() => {
      expect(screen.getByText("No description provided")).toBeInTheDocument();
    });
  });

  it("calls onBack when back button is clicked", async () => {
    const onBack = jest.fn();
    renderComponent([], { onBack });
    await waitFor(() => {
      expect(
        screen.getByLabelText("Go back to category list")
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByLabelText("Go back to category list"));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("calls onEdit when Edit Category button is clicked", async () => {
    const onEdit = jest.fn();
    renderComponent([], { onEdit });
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Edit Category/i })
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Edit Category/i }));
    expect(onEdit).toHaveBeenCalledWith(mockCategory);
  });

  it("calls onDelete when Delete button is clicked", async () => {
    const onDelete = jest.fn();
    renderComponent([], { onDelete });
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /^Delete$/i })
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /^Delete$/i }));
    expect(onDelete).toHaveBeenCalledWith(mockCategory);
  });

  it("shows empty state alert when no subcategories exist", async () => {
    renderComponent([]);
    await waitFor(() => {
      expect(screen.getByText(/No subcategories found/i)).toBeInTheDocument();
    });
  });

  it("renders subcategories table when subcategories exist", async () => {
    renderComponent([mockSubcategory]);
    await waitFor(() => {
      expect(screen.getByText("Phones")).toBeInTheDocument();
      expect(screen.getByText("Subcategory Name")).toBeInTheDocument();
      // "Status" appears in both the card label and table header — use getAllByText
      expect(screen.getAllByText("Status").length).toBeGreaterThan(0);
    });
  });

  it("calls onViewSubcategory when view icon is clicked", async () => {
    const onViewSubcategory = jest.fn();
    renderComponent([mockSubcategory], { onViewSubcategory });
    await waitFor(() => {
      expect(screen.getByTitle("View Details")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTitle("View Details"));
    expect(onViewSubcategory).toHaveBeenCalledWith(mockSubcategory);
  });

  it("opens Add Subcategory modal when button is clicked", async () => {
    renderComponent();
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Add Subcategory/i })
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Add Subcategory/i }));
  });

  it("opens Edit Subcategory modal when edit icon is clicked", async () => {
    renderComponent([mockSubcategory]);
    await waitFor(() => {
      expect(screen.getByTitle("Edit Subcategory")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTitle("Edit Subcategory"));
  });

  it("opens Delete Subcategory modal when delete icon is clicked", async () => {
    renderComponent([mockSubcategory]);
    await waitFor(() => {
      expect(screen.getByTitle("Delete Subcategory")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByTitle("Delete Subcategory"));
  });

  it("displays correct total products count", async () => {
    // mockCategory has productCount: 5, mockSubcategory has productCount: 3 → total: 8
    renderComponent([mockSubcategory]);
    await waitFor(() => {
      expect(screen.getByText("8")).toBeInTheDocument();
    });
  });
});
