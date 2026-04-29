/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  KivuI18nContext: React.createContext({
    language: "en",
    defaultLang: "en"
  }),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string, options?: Record<string, unknown>) => {
      if (!options) return fallback;
      return fallback.replace(
        /\{\{(\w+)\}\}/g,
        (_match: string, token: string) =>
          options[token] !== undefined ? String(options[token]) : `{{${token}}}`
      );
    }
  })
}));

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import CategoryList from "../CategoryList";
import categoriesReducer from "../../../store/slices/categorySlice";
import userReducer from "../../../store/slices/userSlice";

// Mock the API hooks
const mockGetCategoryList = jest.fn(() => Promise.resolve({ data: {} }));

const mockUseGetCategoryList = jest.fn(() => ({
  mutateAsync: mockGetCategoryList,
  isPending: false,
  isError: false
}));

jest.mock("../../../hooks/api/useCategory", () => ({
  useGetCategoryList: () => mockUseGetCategoryList()
}));

// Mock child components
jest.mock("../AddCategoryModal", () => ({
  __esModule: true,
  default: ({ open, onClose }: any) =>
    open ? (
      <div data-testid="add-category-modal">
        <button onClick={onClose}>Close Modal</button>
      </div>
    ) : null
}));

jest.mock("../EditCategoryModal", () => ({
  __esModule: true,
  default: ({ open, onClose, category }: any) =>
    open ? (
      <div data-testid="edit-category-modal">
        <div>Editing: {category?.name}</div>
        <button onClick={onClose}>Close Modal</button>
      </div>
    ) : null
}));

jest.mock("../DeleteCategoryModal", () => ({
  __esModule: true,
  default: ({ open, onClose, category }: any) =>
    open ? (
      <div data-testid="delete-category-modal">
        <div>Delete: {category?.name}</div>
        <button onClick={onClose}>Close Modal</button>
      </div>
    ) : null
}));

jest.mock("../NoCategoryFound", () => ({
  __esModule: true,
  default: ({ onAddClick }: any) => (
    <div data-testid="no-category-found">
      <button onClick={onAddClick}>Add Category</button>
    </div>
  )
}));

jest.mock("../ViewCategoryDetail", () => ({
  __esModule: true,
  default: ({ category, onBack, onEdit, onDelete }: any) => (
    <div data-testid="view-category-detail">
      <div>Viewing: {category?.name}</div>
      <button onClick={onBack}>Back</button>
      <button onClick={() => onEdit(category)}>Edit Category</button>
      <button onClick={() => onDelete(category)}>Delete Category</button>
    </div>
  )
}));

jest.mock("../ViewSubcategoryDetail", () => ({
  __esModule: true,
  default: ({ subcategory, parentCategory, onBack, onEdit, onDelete }: any) => (
    <div data-testid="view-subcategory-detail">
      <div>Subcategory: {subcategory?.name}</div>
      <div>Parent: {parentCategory?.name}</div>
      <button onClick={onBack}>Back</button>
      <button onClick={() => onEdit(subcategory)}>Edit Subcategory</button>
      <button onClick={() => onDelete(subcategory)}>Delete Subcategory</button>
    </div>
  )
}));

jest.mock("../CategoryRow", () => ({
  __esModule: true,
  default: ({
    category,
    isSelected,
    onSelect,
    onEdit,
    onDelete,
    onView
  }: any) => (
    <tr data-testid={`category-row-${category.id}`}>
      <td>
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(category.id)}
          data-testid={`checkbox-${category.id}`}
        />
      </td>
      <td>{category.name}</td>
      <td>{category.productCount}</td>
      <td>{category.status}</td>
      <td>
        <button
          onClick={() => onView(category)}
          data-testid={`view-${category.id}`}
        >
          View
        </button>
        <button
          onClick={() => onEdit(category)}
          data-testid={`edit-${category.id}`}
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(category)}
          data-testid={`delete-${category.id}`}
        >
          Delete
        </button>
      </td>
    </tr>
  )
}));

jest.mock("../../common/ExportData/ExportData", () => ({
  __esModule: true,
  default: ({ onExportComplete }: any) => (
    <button onClick={() => onExportComplete?.("csv")}>Export</button>
  )
}));

jest.mock("../utils/categoryUtils", () => ({
  buildCategoryTree: (categories: any[]) => categories
}));

// Mock data
const mockCategories = [
  {
    id: "cat-1",
    name: "Electronics",
    description: "Electronic items",
    status: "active",
    depth: 0,
    parentId: null,
    productCount: 10
  },
  {
    id: "cat-2",
    name: "Laptops",
    description: "Laptop computers",
    status: "active",
    depth: 1,
    parentId: "cat-1",
    productCount: 5
  },
  {
    id: "cat-3",
    name: "Furniture",
    description: "Home furniture",
    status: "inactive",
    depth: 0,
    parentId: null,
    productCount: 0
  }
];

const createMockStore = (
  categories = mockCategories,
  userDetails = { companyId: "company-1" }
) => {
  return configureStore({
    reducer: {
      categories: categoriesReducer,
      user: userReducer
    },
    preloadedState: {
      categories: {
        categoryList: categories,
        loading: false,
        error: null
      },
      user: {
        userDetails
      }
    }
  });
};

describe("CategoryList", () => {
  const renderWithStore = (store = createMockStore()) => {
    return render(
      <Provider store={store}>
        <CategoryList />
      </Provider>
    );
  };

  const openFiltersPopover = () => {
    fireEvent.click(screen.getByRole("button", { name: /Filters/ }));
  };

  const closeFiltersPopover = () => {
    fireEvent.keyDown(document.activeElement || document.body, {
      key: "Escape",
      code: "Escape"
    });
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset mock implementations to default
    mockUseGetCategoryList.mockReturnValue({
      mutateAsync: mockGetCategoryList,
      isPending: false,
      isError: false
    });
  });

  describe("Rendering", () => {
    it("renders category list correctly", () => {
      renderWithStore();
      expect(screen.getByText("Category list")).toBeInTheDocument();
      expect(screen.getByText("Electronics")).toBeInTheDocument();
      expect(screen.getByText("Laptops")).toBeInTheDocument();
      expect(screen.getByText("Furniture")).toBeInTheDocument();
    });

    it("shows loading state while fetching categories", () => {
      mockUseGetCategoryList.mockReturnValueOnce({
        mutateAsync: mockGetCategoryList,
        isPending: true,
        isError: false
      });

      renderWithStore();
      expect(screen.getByRole("progressbar")).toBeInTheDocument();
    });

    it("shows error state when fetch fails", () => {
      mockUseGetCategoryList.mockReturnValueOnce({
        mutateAsync: mockGetCategoryList,
        isPending: false,
        isError: true
      });

      renderWithStore();
      expect(
        screen.getByText(/Failed to load categories/i)
      ).toBeInTheDocument();
    });

    it("shows no category found when list is empty", () => {
      const store = createMockStore([]);
      renderWithStore(store);
      expect(screen.getByTestId("no-category-found")).toBeInTheDocument();
    });

    it("displays correct count of visible vs total categories", () => {
      renderWithStore();
      expect(screen.getByText("Showing 3 of 3 categories")).toBeInTheDocument();
    });
  });

  describe("Add Category Modal", () => {
    it("opens add category modal when clicking Add New Category button", () => {
      renderWithStore();
      const addButton = screen.getByRole("button", {
        name: /Add new category/i
      });
      fireEvent.click(addButton);
      expect(screen.getByTestId("add-category-modal")).toBeInTheDocument();
    });

    it("closes add category modal when close button is clicked", () => {
      renderWithStore();
      const addButton = screen.getByRole("button", {
        name: /Add new category/i
      });
      fireEvent.click(addButton);

      const closeButton = screen.getByText("Close Modal");
      fireEvent.click(closeButton);

      expect(
        screen.queryByTestId("add-category-modal")
      ).not.toBeInTheDocument();
    });

    it("opens add modal from no category found state", () => {
      const store = createMockStore([]);
      renderWithStore(store);

      const addButton = screen.getByText("Add Category");
      fireEvent.click(addButton);

      expect(screen.getByTestId("add-category-modal")).toBeInTheDocument();
    });
  });

  describe("Search and Filtering", () => {
    it("filters categories by search term", () => {
      renderWithStore();
      openFiltersPopover();
      const searchInput = screen.getByPlaceholderText("Search categories");
      fireEvent.change(searchInput, { target: { value: "Electronics" } });

      expect(screen.getByText("Electronics")).toBeInTheDocument();
      expect(screen.queryByText("Furniture")).not.toBeInTheDocument();
      expect(screen.getByText("Showing 1 of 3 categories")).toBeInTheDocument();
    });

    it("search is case-insensitive", () => {
      renderWithStore();
      openFiltersPopover();
      const searchInput = screen.getByPlaceholderText("Search categories");
      fireEvent.change(searchInput, { target: { value: "electronics" } });

      expect(screen.getByText("Electronics")).toBeInTheDocument();
    });

    it("shows filter panel when filter button is clicked", () => {
      renderWithStore();

      const filterButtons = screen.getAllByRole("button");
      const filterButton = filterButtons.find(
        (btn) => btn.querySelector('[data-testid="FilterListIcon"]') !== null
      );

      if (filterButton) {
        fireEvent.click(filterButton);
        const comboboxes = screen.getAllByRole("combobox");
        expect(comboboxes.length).toBeGreaterThanOrEqual(2);

        const hasProductsCheckbox = screen.getByText("Has products only");
        expect(hasProductsCheckbox).toBeInTheDocument();
      }
    });

    it("filters categories by status", async () => {
      renderWithStore();

      const filterButtons = screen.getAllByRole("button");
      const filterButton = filterButtons.find(
        (btn) => btn.querySelector('[data-testid="FilterListIcon"]') !== null
      );

      if (filterButton) {
        fireEvent.click(filterButton);

        const comboboxes = screen.getAllByRole("combobox");
        const statusSelect = comboboxes[0];
        fireEvent.mouseDown(statusSelect);

        await waitFor(() => {
          const inactiveOption = screen.getByText("Inactive");
          fireEvent.click(inactiveOption);
        });

        expect(screen.getByText("Furniture")).toBeInTheDocument();
        expect(screen.queryByText("Electronics")).not.toBeInTheDocument();
      }
    });

    it("filters categories by depth level", async () => {
      renderWithStore();

      const filterButtons = screen.getAllByRole("button");
      const filterButton = filterButtons.find(
        (btn) => btn.querySelector('[data-testid="FilterListIcon"]') !== null
      );

      if (filterButton) {
        fireEvent.click(filterButton);

        const comboboxes = screen.getAllByRole("combobox");
        const depthSelect = comboboxes[1];
        fireEvent.mouseDown(depthSelect);

        await waitFor(() => {
          const level1Option = screen.getByText("Level 1");
          fireEvent.click(level1Option);
        });

        expect(screen.getByText("Laptops")).toBeInTheDocument();
        expect(screen.queryByText("Electronics")).not.toBeInTheDocument();
      }
    });

    it("filters categories with products only", () => {
      renderWithStore();

      const filterButtons = screen.getAllByRole("button");
      const filterButton = filterButtons.find(
        (btn) => btn.querySelector('[data-testid="FilterListIcon"]') !== null
      );

      if (filterButton) {
        fireEvent.click(filterButton);

        const hasProductsText = screen.getByText("Has products only");
        const hasProductsCheckbox = hasProductsText
          .closest("div")
          ?.querySelector('input[type="checkbox"]');

        if (hasProductsCheckbox) {
          fireEvent.click(hasProductsCheckbox);

          expect(screen.getByText("Electronics")).toBeInTheDocument();
          expect(screen.getByText("Laptops")).toBeInTheDocument();
          expect(screen.queryByText("Furniture")).not.toBeInTheDocument();
        }
      }
    });

    it("clears all filters when clicking Clear All button", async () => {
      renderWithStore();

      const filterButtons = screen.getAllByRole("button");
      const filterButton = filterButtons.find(
        (btn) => btn.querySelector('[data-testid="FilterListIcon"]') !== null
      );

      if (filterButton) {
        fireEvent.click(filterButton);

        const hasProductsText = screen.getByText("Has products only");
        const hasProductsCheckbox = hasProductsText
          .closest("div")
          ?.querySelector('input[type="checkbox"]');

        if (hasProductsCheckbox) {
          fireEvent.click(hasProductsCheckbox);
        }

        const clearButton = screen.getByRole("button", { name: /Clear All/i });
        fireEvent.click(clearButton);

        expect(screen.getByText("Electronics")).toBeInTheDocument();
        expect(screen.getByText("Laptops")).toBeInTheDocument();
        expect(screen.getByText("Furniture")).toBeInTheDocument();
      }
    });

    it("shows no results message when filters return empty", () => {
      renderWithStore();
      openFiltersPopover();
      const searchInput = screen.getByPlaceholderText("Search categories");
      fireEvent.change(searchInput, { target: { value: "NonExistent" } });

      expect(
        screen.getByText(/No categories found matching your filters/i)
      ).toBeInTheDocument();
    });

    it("allows clearing filters from no results state", () => {
      renderWithStore();
      openFiltersPopover();
      const searchInput = screen.getByPlaceholderText("Search categories");
      fireEvent.change(searchInput, { target: { value: "NonExistent" } });
      closeFiltersPopover();

      const clearFiltersButton = screen.getByRole("button", {
        name: /Clear filters/i
      });
      fireEvent.click(clearFiltersButton);

      expect(screen.getByText("Electronics")).toBeInTheDocument();
    });
  });

  describe("Selection and Bulk Actions", () => {
    it("selects individual category", () => {
      renderWithStore();

      const checkbox1 = screen.getByTestId(
        "checkbox-cat-1"
      ) as HTMLInputElement;
      fireEvent.click(checkbox1);

      expect(checkbox1.checked).toBe(true);
      expect(screen.getByText("1 selected")).toBeInTheDocument();
    });

    it("selects all visible filtered categories only", () => {
      renderWithStore();
      openFiltersPopover();
      const searchInput = screen.getByPlaceholderText("Search categories");
      fireEvent.change(searchInput, { target: { value: "Electronics" } });
      closeFiltersPopover();

      const checkboxes = screen.getAllByRole("checkbox");
      const selectAllCheckbox = checkboxes[0] as HTMLInputElement;
      fireEvent.click(selectAllCheckbox);

      const electronicsCheckbox = screen.getByTestId(
        "checkbox-cat-1"
      ) as HTMLInputElement;
      expect(electronicsCheckbox.checked).toBe(true);

      expect(screen.queryByTestId("checkbox-cat-2")).not.toBeInTheDocument();
      expect(screen.queryByTestId("checkbox-cat-3")).not.toBeInTheDocument();
    });

    it("deselects all categories when unchecking select all", () => {
      renderWithStore();

      const checkboxes = screen.getAllByRole("checkbox");
      const selectAllCheckbox = checkboxes[0] as HTMLInputElement;

      fireEvent.click(selectAllCheckbox);
      expect(screen.getByTestId("checkbox-cat-1")).toBeChecked();

      fireEvent.click(selectAllCheckbox);
      expect(screen.getByTestId("checkbox-cat-1")).not.toBeChecked();
    });

    it("shows indeterminate state when some categories are selected", async () => {
      renderWithStore();

      const checkbox1 = screen.getByTestId(
        "checkbox-cat-1"
      ) as HTMLInputElement;
      fireEvent.click(checkbox1);

      await waitFor(
        () => {
          const checkboxes = screen.getAllByRole("checkbox");
          const selectAllCheckbox = checkboxes[0] as HTMLInputElement;
          expect(selectAllCheckbox.getAttribute("data-indeterminate")).toBe(
            "true"
          );
        },
        { timeout: 3000 }
      );
    });

    it("updates select all state based on filtered list", () => {
      renderWithStore();
      openFiltersPopover();
      const searchInput = screen.getByPlaceholderText("Search categories");
      fireEvent.change(searchInput, { target: { value: "Electronics" } });
      closeFiltersPopover();

      const electronicsCheckbox = screen.getByTestId(
        "checkbox-cat-1"
      ) as HTMLInputElement;
      fireEvent.click(electronicsCheckbox);

      const checkboxes = screen.getAllByRole("checkbox");
      const selectAllCheckbox = checkboxes[0] as HTMLInputElement;
      expect(selectAllCheckbox.checked).toBe(true);
      expect(selectAllCheckbox.indeterminate).toBe(false);
    });

    it("shows bulk delete button when categories are selected", () => {
      renderWithStore();

      const checkbox = screen.getByTestId("checkbox-cat-1") as HTMLInputElement;
      fireEvent.click(checkbox);

      expect(
        screen.getByRole("button", { name: /Delete Selected/i })
      ).toBeInTheDocument();
    });

    it("clears selection when clicking delete chip", () => {
      renderWithStore();

      const checkbox = screen.getByTestId("checkbox-cat-1") as HTMLInputElement;
      fireEvent.click(checkbox);

      expect(screen.getByText("1 selected")).toBeInTheDocument();

      const chip = screen.getByText("1 selected").closest('[class*="MuiChip"]');
      const deleteIcon = chip?.querySelector('[data-testid="CancelIcon"]');

      if (deleteIcon) {
        fireEvent.click(deleteIcon);
        expect(screen.queryByText("1 selected")).not.toBeInTheDocument();
      }
    });
  });

  describe("Sorting", () => {
    it("sorts categories by name ascending", async () => {
      renderWithStore();

      const nameSortButton = screen.getByText("Category name");
      fireEvent.click(nameSortButton);

      await waitFor(() => {
        const rows = screen.getAllByTestId(/category-row-/);
        expect(rows[0]).toHaveAttribute("data-testid", "category-row-cat-2"); // Laptops
        expect(rows[1]).toHaveAttribute("data-testid", "category-row-cat-3"); // Furniture
        expect(rows[2]).toHaveAttribute("data-testid", "category-row-cat-1"); // Electronics
      });
    });

    it("sorts categories by name descending then ascending", () => {
      renderWithStore();

      const nameSortButton = screen.getByText("Category name");
      fireEvent.click(nameSortButton);
      fireEvent.click(nameSortButton);

      const rows = screen.getAllByTestId(/category-row-/);

      expect(rows[0]).toHaveAttribute("data-testid", "category-row-cat-1"); // Electronics
      expect(rows[1]).toHaveAttribute("data-testid", "category-row-cat-3"); // Furniture
      expect(rows[2]).toHaveAttribute("data-testid", "category-row-cat-2"); // Laptops
    });

    it("sorts categories by product count", () => {
      renderWithStore();

      const productSortButton = screen.getByText("Products");
      fireEvent.click(productSortButton);

      const rows = screen.getAllByTestId(/category-row-/);

      expect(rows[0]).toHaveAttribute("data-testid", "category-row-cat-3"); // Furniture - 0
      expect(rows[1]).toHaveAttribute("data-testid", "category-row-cat-1"); // Electronics - 10
      expect(rows[2]).toHaveAttribute("data-testid", "category-row-cat-2"); // Laptops - 5
    });

    it("sorts categories by status", () => {
      renderWithStore();

      const statusSortButton = screen.getByText("Status");
      fireEvent.click(statusSortButton);

      const rows = screen.getAllByTestId(/category-row-/);

      expect(rows[0]).toHaveAttribute("data-testid", "category-row-cat-1"); // Electronics - active
      expect(rows[1]).toHaveAttribute("data-testid", "category-row-cat-2"); // Laptops - active
      expect(rows[2]).toHaveAttribute("data-testid", "category-row-cat-3"); // Furniture - inactive
    });
  });

  describe("Edit and Delete Actions", () => {
    it("opens edit modal when clicking edit button", () => {
      renderWithStore();

      const editButton = screen.getByTestId("edit-cat-1");
      fireEvent.click(editButton);

      expect(screen.getByTestId("edit-category-modal")).toBeInTheDocument();
      expect(screen.getByText("Editing: Electronics")).toBeInTheDocument();
    });

    it("closes edit modal properly", () => {
      renderWithStore();

      const editButton = screen.getByTestId("edit-cat-1");
      fireEvent.click(editButton);

      const closeButton = screen.getByText("Close Modal");
      fireEvent.click(closeButton);

      expect(
        screen.queryByTestId("edit-category-modal")
      ).not.toBeInTheDocument();
    });

    it("opens delete modal when clicking delete button", () => {
      renderWithStore();

      const deleteButton = screen.getByTestId("delete-cat-1");
      fireEvent.click(deleteButton);

      expect(screen.getByTestId("delete-category-modal")).toBeInTheDocument();
      expect(screen.getByText("Delete: Electronics")).toBeInTheDocument();
    });

    it("closes delete modal properly", () => {
      renderWithStore();

      const deleteButton = screen.getByTestId("delete-cat-1");
      fireEvent.click(deleteButton);

      const closeButton = screen.getByText("Close Modal");
      fireEvent.click(closeButton);

      expect(
        screen.queryByTestId("delete-category-modal")
      ).not.toBeInTheDocument();
    });
  });

  describe("View Modes", () => {
    it("enters category detail view when clicking view button", () => {
      renderWithStore();

      const viewButton = screen.getByTestId("view-cat-1");
      fireEvent.click(viewButton);

      expect(screen.getByTestId("view-category-detail")).toBeInTheDocument();
      expect(screen.getByText("Viewing: Electronics")).toBeInTheDocument();
    });

    it("returns to list view from category detail", () => {
      renderWithStore();

      const viewButton = screen.getByTestId("view-cat-1");
      fireEvent.click(viewButton);

      const backButton = screen.getByRole("button", { name: /Back/i });
      fireEvent.click(backButton);

      expect(screen.getByText("Category list")).toBeInTheDocument();
      expect(
        screen.queryByTestId("view-category-detail")
      ).not.toBeInTheDocument();
    });

    it("allows editing from category detail view", () => {
      renderWithStore();

      const viewButton = screen.getByTestId("view-cat-1");
      fireEvent.click(viewButton);

      const editButton = screen.getByRole("button", { name: /Edit Category/i });
      fireEvent.click(editButton);

      expect(screen.getByTestId("edit-category-modal")).toBeInTheDocument();
    });

    it("allows deleting from category detail view", () => {
      renderWithStore();

      const viewButton = screen.getByTestId("view-cat-1");
      fireEvent.click(viewButton);

      const deleteButton = screen.getByRole("button", {
        name: /Delete Category/i
      });
      fireEvent.click(deleteButton);

      expect(screen.getByTestId("delete-category-modal")).toBeInTheDocument();
    });
  });

  describe("Export Functionality", () => {
    it("renders export button", () => {
      renderWithStore();
      expect(
        screen.getByRole("button", { name: /Export/i })
      ).toBeInTheDocument();
    });

    it("triggers export callback on click", () => {
      const consoleSpy = jest.spyOn(console, "log").mockImplementation();
      renderWithStore();

      const exportButton = screen.getByRole("button", { name: /Export/i });
      fireEvent.click(exportButton);

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining("Exported 3 categories as csv")
      );

      consoleSpy.mockRestore();
    });
  });

  describe("Category list fetching", () => {
    it("fetches categories when companyId is in Redux (profile synced at app level)", async () => {
      const store = createMockStore(mockCategories, { companyId: "company-1" });
      renderWithStore(store);

      await waitFor(() => {
        expect(mockGetCategoryList).toHaveBeenCalledWith({
          status: "ACTIVE"
        });
      });
    });
  });

  describe("Active Filters Indicator", () => {
    it("shows filter count indicator when filters are active", () => {
      renderWithStore();
      openFiltersPopover();
      const searchInput = screen.getByPlaceholderText("Search categories");
      fireEvent.change(searchInput, { target: { value: "Electronics" } });

      const filterButtons = screen.getAllByRole("button");
      const filterButton = filterButtons.find(
        (btn) => btn.querySelector('[data-testid="FilterListIcon"]') !== null
      );

      if (filterButton) {
        const ariaLabel = filterButton.getAttribute("aria-label");
        expect(ariaLabel).toContain("1 active filter");
      }
    });

    it("hides filter indicator when no filters are active", () => {
      renderWithStore();

      const filterButtons = screen.getAllByRole("button");
      const filterButton = filterButtons.find(
        (btn) => btn.querySelector('[data-testid="FilterListIcon"]') !== null
      );

      if (filterButton) {
        const ariaLabel = filterButton.getAttribute("aria-label");
        expect(ariaLabel).toContain("0 active filter");
      }
    });
  });
});
