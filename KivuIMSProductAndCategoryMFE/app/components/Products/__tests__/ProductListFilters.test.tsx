// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  UserRole: { COMPANY_ADMIN: "COMPANY_ADMIN" },
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback
  })
}));

jest.mock("../../../hooks/api/useCategory", () => ({
  useGetCategoryList: jest.fn()
}));

// Always return an array to prevent .map() on undefined
jest.mock("../../Category/utils/categoryUtils", () => ({
  getLeafCategories: jest.fn(() => [])
}));

jest.mock("../CompanyAdminInventoryStoreBar", () => ({
  __esModule: true,
  default: ({
    selectedStoreId,
    onSelectedStoreIdChange
  }: {
    selectedStoreId: string | null;
    onSelectedStoreIdChange: (id: string | null) => void;
  }) => (
    <div data-testid="company-admin-inventory-store-bar-mock">
      <span data-testid="mock-selected-store">{selectedStoreId ?? ""}</span>
      <button
        type="button"
        onClick={() => onSelectedStoreIdChange("store-from-mock")}
      >
        mock-change-store
      </button>
    </div>
  )
}));

jest.mock("../../../store/slices/productSlice", () => ({
  updateProductListFilterForm: jest.fn((payload) => ({
    type: "products/updateProductListFilterForm",
    payload
  })),
  setProductListRequest: jest.fn((payload) => ({
    type: "products/setProductListRequest",
    payload
  })),
  resetProductListFilters: jest.fn(() => ({
    type: "products/resetProductListFilters"
  })),
  setCompanyAdminProductListStoreFilter: jest.fn((payload) => ({
    type: "products/setCompanyAdminProductListStoreFilter",
    payload
  }))
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { useGetCategoryList } from "../../../hooks/api/useCategory";
import { getLeafCategories } from "../../Category/utils/categoryUtils";
import {
  updateProductListFilterForm,
  setProductListRequest,
  resetProductListFilters,
  setCompanyAdminProductListStoreFilter
} from "../../../store/slices/productSlice";
import ProductListFilters from "../filters/ProductListFilters";

const theme = createTheme();

const mockFilters = {
  name: "",
  brandName: "",
  categoryPath: "",
  status: "",
  minSalesPrice: "",
  maxSalesPrice: "",
  minQuantityInStock: "",
  maxQuantityInStock: "",
  expirationDate: "",
  expirationDateFrom: "",
  expirationDateTo: ""
};

type MockStoreOpts = {
  userDetails?: { role?: string; companyId?: string };
  companyAdminProductListStoreIdByCompany?: Record<string, string>;
};

const makeMockStore = (filters = mockFilters, opts: MockStoreOpts = {}) =>
  configureStore({
    reducer: {
      products: (
        state = {
          productListFilterForm: filters,
          companyAdminProductListStoreIdByCompany:
            opts.companyAdminProductListStoreIdByCompany ?? {}
        }
      ) => state,
      user: (
        state = {
          userDetails: opts.userDetails ?? {
            role: "STORE_ADMIN",
            companyId: "company-1"
          }
        }
      ) => state
    }
  });

const mockMutateAsync = jest.fn();

const renderComponent = (
  props: Partial<React.ComponentProps<typeof ProductListFilters>> = {},
  filters = mockFilters,
  storeOpts: MockStoreOpts = {}
) => {
  const store = makeMockStore(filters, storeOpts);
  return render(
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <ProductListFilters {...props} />
      </ThemeProvider>
    </Provider>
  );
};

describe("ProductListFilters", () => {
  beforeEach(() => {
    // Use mockReset to clear calls AND restore implementations separately
    jest.clearAllMocks();

    // Restore action creator implementations after clearAllMocks wipes them
    (updateProductListFilterForm as jest.Mock).mockImplementation(
      (payload) => ({
        type: "products/updateProductListFilterForm",
        payload
      })
    );
    (setProductListRequest as jest.Mock).mockImplementation((payload) => ({
      type: "products/setProductListRequest",
      payload
    }));
    (resetProductListFilters as jest.Mock).mockImplementation(() => ({
      type: "products/resetProductListFilters"
    }));
    (setCompanyAdminProductListStoreFilter as jest.Mock).mockImplementation(
      (payload) => ({
        type: "products/setCompanyAdminProductListStoreFilter",
        payload
      })
    );

    (useGetCategoryList as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync.mockResolvedValue([]),
      isPending: false
    });

    (getLeafCategories as jest.Mock).mockReturnValue([]);
  });

  it("renders correctly and matches snapshot", async () => {
    const { asFragment } = renderComponent();
    await waitFor(() => {
      expect(screen.getByText("Filter products")).toBeInTheDocument();
    });
    expect(asFragment()).toMatchSnapshot();
  });

  it("renders Filter products title", async () => {
    renderComponent();
    await waitFor(() => {
      expect(screen.getByText("Filter products")).toBeInTheDocument();
    });
  });

  it("renders all filter fields", async () => {
    renderComponent();
    await waitFor(() => {
      expect(screen.getByLabelText(/^Name$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/^Brand$/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Min sales price/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Max sales price/i)).toBeInTheDocument();
      expect(
        screen.getByLabelText(/Min quantity in stock/i)
      ).toBeInTheDocument();
      expect(
        screen.getByLabelText(/Max quantity in stock/i)
      ).toBeInTheDocument();
      expect(screen.getByLabelText(/Expiration date/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Expiration from/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Expiration to/i)).toBeInTheDocument();
    });
  });

  it("renders Apply and Clear buttons", async () => {
    renderComponent();
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Apply/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Clear/i })
      ).toBeInTheDocument();
    });
  });

  it("dispatches updateProductListFilterForm when Name field changes", async () => {
    renderComponent();
    await waitFor(() => {
      expect(screen.getByLabelText(/^Name$/i)).toBeInTheDocument();
    });
    fireEvent.change(screen.getByLabelText(/^Name$/i), {
      target: { value: "laptop" }
    });
    expect(updateProductListFilterForm).toHaveBeenCalledWith({
      key: "name",
      value: "laptop"
    });
  });

  it("dispatches updateProductListFilterForm when Brand field changes", async () => {
    renderComponent();
    await waitFor(() => {
      expect(screen.getByLabelText(/^Brand$/i)).toBeInTheDocument();
    });
    fireEvent.change(screen.getByLabelText(/^Brand$/i), {
      target: { value: "Samsung" }
    });
    expect(updateProductListFilterForm).toHaveBeenCalledWith({
      key: "brandName",
      value: "Samsung"
    });
  });

  it("dispatches setProductListRequest when Apply button is clicked", async () => {
    const onApplySuccess = jest.fn();
    renderComponent({ onApplySuccess });
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Apply/i })
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Apply/i }));
    expect(setProductListRequest).toHaveBeenCalled();
    expect(onApplySuccess).toHaveBeenCalledTimes(1);
  });

  it("dispatches resetProductListFilters when Clear button is clicked", async () => {
    const onClearSuccess = jest.fn();
    renderComponent({ onClearSuccess });
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Clear/i })
      ).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole("button", { name: /Clear/i }));
    expect(resetProductListFilters).toHaveBeenCalled();
    expect(onClearSuccess).toHaveBeenCalledTimes(1);
  });

  it("calls onApplySuccess without error when not provided", async () => {
    renderComponent();
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Apply/i })
      ).toBeInTheDocument();
    });
    expect(() =>
      fireEvent.click(screen.getByRole("button", { name: /Apply/i }))
    ).not.toThrow();
  });

  it("calls onClearSuccess without error when not provided", async () => {
    renderComponent();
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Clear/i })
      ).toBeInTheDocument();
    });
    expect(() =>
      fireEvent.click(screen.getByRole("button", { name: /Clear/i }))
    ).not.toThrow();
  });

  it("fetches category list on mount", async () => {
    renderComponent();
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        status: "ACTIVE"
      });
    });
  });

  it("renders category options when category list is loaded", async () => {
    const mockCategories = [
      { id: "cat1", name: "Electronics", path: "Electronics" },
      { id: "cat2", name: "Phones", path: "Electronics/Phones" }
    ];
    mockMutateAsync.mockResolvedValue(mockCategories);
    (getLeafCategories as jest.Mock).mockReturnValue(mockCategories);

    renderComponent();

    // Wait for the async fetch to complete
    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalled();
    });

    // MUI Select renders options in a portal — open the dropdown first
    const categoryCombobox = screen.getAllByRole("combobox").find((el) => {
      const labelledBy = el.getAttribute("aria-labelledby") ?? "";
      return (
        labelledBy.toLowerCase().includes("category") ||
        el.closest(".MuiFormControl-root")?.querySelector("label")
          ?.textContent === "Category"
      );
    });

    expect(categoryCombobox).toBeTruthy();
    fireEvent.mouseDown(categoryCombobox!);

    await waitFor(() => {
      expect(screen.getByText("Electronics")).toBeInTheDocument();
      expect(screen.getByText("Phones")).toBeInTheDocument();
    });
  });

  it("disables Category field while categories are loading", async () => {
    (useGetCategoryList as jest.Mock).mockReturnValue({
      mutateAsync: jest.fn(() => new Promise(() => {})), // never resolves
      isPending: true
    });
    renderComponent();
    await waitFor(() => {
      const comboboxes = screen.getAllByRole("combobox");
      expect(comboboxes.some((el) => el.hasAttribute("aria-disabled"))).toBe(
        true
      );
    });
  });

  it("renders pre-filled values from store filters", async () => {
    renderComponent({}, { ...mockFilters, name: "tablet", brandName: "Apple" });
    await waitFor(() => {
      expect(screen.getByDisplayValue("tablet")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Apple")).toBeInTheDocument();
    });
  });

  it("renders company admin store filter and dispatches store change", async () => {
    renderComponent({}, mockFilters, {
      userDetails: { role: "COMPANY_ADMIN", companyId: "comp-1" },
      companyAdminProductListStoreIdByCompany: { "comp-1": "store-a" }
    });
    await waitFor(() => {
      expect(
        screen.getByTestId("company-admin-inventory-store-bar-mock")
      ).toBeInTheDocument();
    });
    expect(screen.getByTestId("mock-selected-store")).toHaveTextContent(
      "store-a"
    );
    fireEvent.click(screen.getByRole("button", { name: /mock-change-store/i }));
    expect(setCompanyAdminProductListStoreFilter).toHaveBeenCalledWith({
      companyId: "comp-1",
      storeId: "store-from-mock"
    });
  });
});
