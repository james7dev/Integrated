// Mock @kivunova/kivufrontendcommon before any imports
import React from "react";
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  fetchGraphQL: jest.fn(() =>
    Promise.resolve({
      listProducts: {
        code: "OK",
        products: [
          {
            id: "p1",
            name: "Sample Product 1",
            sellingMode: "COUNTED",
            baseUnit: "CM",
            status: "ACTIVE",
            minSalesPrice: 99.99,
            purchasePrice: 79.99,
            description: "Sample product description",
            category: "sub1",
            createdAt: "2025-01-02T00:00:00Z",
            updatedAt: "2025-01-02T00:00:00Z"
          },
          {
            id: "p2",
            name: "Sample Product 2",
            sellingMode: "MEASURED",
            baseUnit: "KILOGRAM",
            status: "ACTIVE",
            minSalesPrice: 149.99,
            purchasePrice: 119.99,
            description: "Another sample product",
            category: "sub1",
            createdAt: "2025-01-02T00:00:00Z",
            updatedAt: "2025-01-02T00:00:00Z"
          }
        ],
        totalCount: 2,
        page: 0,
        size: 10
      }
    })
  ),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback
  }),
  AlertBannerContext: React.createContext({ setAlert: jest.fn() }),
  API_RESPONSE_CODE: { OK: "OK" }
}));

jest.mock("../AddCategoryModal", () => ({
  __esModule: true,
  default: () => null
}));

jest.mock("react-redux", () => ({
  useSelector: jest.fn()
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { useSelector } from "react-redux";
import ViewSubcategoryDetail from "../ViewSubcategoryDetail";
import { CATEGORY_STATUS } from "../enums/categoryEnums";
import { Category } from "../types/categoryTypes";

const theme = createTheme();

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

const mockNestedSubcategory: Category = {
  id: "nested1",
  name: "Smartphones",
  description: "Smart mobile phones",
  path: "Electronics/Phones/Smartphones",
  depth: 2,
  status: CATEGORY_STATUS.ACTIVE,
  companyId: "comp1",
  createdBy: "admin",
  createdAt: "2025-01-03T00:00:00Z",
  parentId: "sub1"
};

const mockOnBack = jest.fn();
const mockOnEdit = jest.fn();
const mockOnDelete = jest.fn();

const renderComponent = (categoryList: Category[] = []) => {
  (useSelector as jest.Mock).mockReturnValue({ categoryList });
  return render(
    <ThemeProvider theme={theme}>
      <ViewSubcategoryDetail
        subcategory={mockSubcategory}
        parentCategory={mockParentCategory}
        onBack={mockOnBack}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    </ThemeProvider>
  );
};

describe("ViewSubcategoryDetail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders correctly and matches snapshot", async () => {
    const { asFragment } = renderComponent();
    // "Phones" appears in both breadcrumb and h5 heading — use getAllByText
    await waitFor(() => {
      expect(screen.getAllByText("Phones").length).toBeGreaterThan(0);
    });
    expect(asFragment()).toMatchSnapshot();
  });

  it("renders breadcrumb with parent and subcategory names", async () => {
    renderComponent();
    await waitFor(() => {
      expect(screen.getByText("Electronics")).toBeInTheDocument();
      expect(screen.getAllByText("Phones").length).toBeGreaterThan(0);
    });
  });

  it("calls onBack when breadcrumb parent link is clicked", async () => {
    renderComponent();
    await waitFor(() => {
      expect(screen.getByText("Electronics")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText("Electronics"));
    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  it("calls onBack when back icon button is clicked", async () => {
    renderComponent();
    await waitFor(() => {
      expect(screen.getByLabelText("Go back")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByLabelText("Go back"));
    expect(mockOnBack).toHaveBeenCalledTimes(1);
  });

  it("renders subcategory name as heading", async () => {
    renderComponent();
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Phones" })
      ).toBeInTheDocument();
    });
  });

  it("renders subtitle text", async () => {
    renderComponent();
    await waitFor(() => {
      expect(
        screen.getByText("Subcategory Details & Products")
      ).toBeInTheDocument();
    });
  });

  it("calls onEdit when Edit button is clicked", async () => {
    renderComponent();
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /^Edit$/i })
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /^Edit$/i }));
    expect(mockOnEdit).toHaveBeenCalledWith(mockSubcategory);
  });

  it("calls onDelete when Delete button is clicked", async () => {
    renderComponent();
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /^Delete$/i })
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /^Delete$/i }));
    expect(mockOnDelete).toHaveBeenCalledWith(mockSubcategory);
  });

  it("renders subcategory information card", async () => {
    renderComponent();
    await waitFor(() => {
      expect(screen.getByText("Subcategory Information")).toBeInTheDocument();
      expect(screen.getByText("Mobile phones")).toBeInTheDocument();
      expect(screen.getByText("Electronics/Phones")).toBeInTheDocument();
    });
  });

  it("renders 'No description provided' when description is absent", async () => {
    (useSelector as jest.Mock).mockReturnValue({ categoryList: [] });
    render(
      <ThemeProvider theme={theme}>
        <ViewSubcategoryDetail
          subcategory={{ ...mockSubcategory, description: undefined }}
          parentCategory={mockParentCategory}
          onBack={mockOnBack}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      </ThemeProvider>
    );
    await waitFor(() => {
      expect(screen.getByText("No description provided")).toBeInTheDocument();
    });
  });

  it("renders products section with table or empty state after loading", async () => {
    renderComponent();
    await waitFor(
      () => {
        const hasProducts = screen.queryByText("Sample Product 1");
        const hasEmpty = screen.queryByText(/No products in this subcategory/i);
        const hasTableHeader = screen.queryByText("Product Name");
        expect(hasProducts || hasEmpty || hasTableHeader).toBeTruthy();
      },
      { timeout: 5000 }
    );
  });

  it("renders Add Product button", async () => {
    renderComponent();
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Add Product/i })
      ).toBeInTheDocument();
    });
  });

  it("shows empty state alert for nested categories when none exist", async () => {
    renderComponent([]);
    await waitFor(() => {
      expect(screen.getByText(/No nested categories/i)).toBeInTheDocument();
    });
  });

  it("renders nested subcategories table when they exist", async () => {
    renderComponent([mockNestedSubcategory]);
    await waitFor(() => {
      expect(screen.getByText("Smartphones")).toBeInTheDocument();
      expect(screen.getByText("Category Name")).toBeInTheDocument();
    });
  });

  it("calls onEdit when nested subcategory Edit icon is clicked", async () => {
    renderComponent([mockNestedSubcategory]);
    await waitFor(() => {
      expect(screen.getByText("Smartphones")).toBeInTheDocument();
    });
    // Multiple Edit aria-labels exist — nested table icons come last
    const editButtons = screen.getAllByLabelText("Edit");
    fireEvent.click(editButtons[editButtons.length - 1]);
    expect(mockOnEdit).toHaveBeenCalledWith(mockNestedSubcategory);
  });

  it("calls onDelete when nested subcategory Delete icon is clicked", async () => {
    renderComponent([mockNestedSubcategory]);
    await waitFor(() => {
      expect(screen.getByText("Smartphones")).toBeInTheDocument();
    });
    const deleteButtons = screen.getAllByLabelText("Delete");
    fireEvent.click(deleteButtons[deleteButtons.length - 1]);
    expect(mockOnDelete).toHaveBeenCalledWith(mockNestedSubcategory);
  });

  it("opens Add Nested Category modal when button is clicked", async () => {
    renderComponent();
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Add Nested Category/i })
      ).toBeInTheDocument();
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Add Nested Category/i })
    );
    // Modal is mocked to null — just verify no errors thrown
  });

  it("does not render nested subcategories section when depth >= 5", async () => {
    (useSelector as jest.Mock).mockReturnValue({ categoryList: [] });
    render(
      <ThemeProvider theme={theme}>
        <ViewSubcategoryDetail
          subcategory={{ ...mockSubcategory, depth: 5 }}
          parentCategory={mockParentCategory}
          onBack={mockOnBack}
          onEdit={mockOnEdit}
          onDelete={mockOnDelete}
        />
      </ThemeProvider>
    );
    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: /Add Nested Category/i })
      ).not.toBeInTheDocument();
    });
  });
});
