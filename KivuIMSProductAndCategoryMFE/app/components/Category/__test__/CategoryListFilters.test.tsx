// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CategoryListFilters, {
  CategoryListFiltersProps
} from "../CategoryListFilters";

const theme = createTheme();

const defaultProps: CategoryListFiltersProps = {
  search: "",
  onSearchChange: jest.fn(),
  statusFilter: "all",
  onStatusFilterChange: jest.fn(),
  depthFilter: "all",
  onDepthFilterChange: jest.fn(),
  hasProductsFilter: false,
  onHasProductsFilterChange: jest.fn(),
  uniqueDepths: [0, 1, 2],
  onClear: jest.fn(),
  activeCount: 0
};

const renderFilters = (props: Partial<CategoryListFiltersProps> = {}) =>
  render(
    <ThemeProvider theme={theme}>
      <CategoryListFilters {...defaultProps} {...props} />
    </ThemeProvider>
  );

describe("CategoryListFilters", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders correctly and matches snapshot", () => {
    const { asFragment } = renderFilters();
    expect(asFragment()).toMatchSnapshot();
  });

  it("renders Filters title", () => {
    renderFilters();
    expect(screen.getByText("Filters")).toBeInTheDocument();
  });

  it("does not show active count when activeCount is 0", () => {
    renderFilters({ activeCount: 0 });
    expect(screen.queryByText(/active/i)).not.toBeInTheDocument();
  });

  it("shows active count when activeCount is greater than 0", () => {
    renderFilters({ activeCount: 3 });
    expect(screen.getByText(/3 active/i)).toBeInTheDocument();
  });

  it("renders search field with correct value", () => {
    renderFilters({ search: "phones" });
    expect(screen.getByDisplayValue("phones")).toBeInTheDocument();
  });

  it("calls onSearchChange when search input changes", () => {
    const onSearchChange = jest.fn();
    renderFilters({ onSearchChange });
    const input = screen.getByLabelText(/Search categories/i);
    fireEvent.change(input, { target: { value: "laptop" } });
    expect(onSearchChange).toHaveBeenCalledWith("laptop");
  });

  it("renders 'Has products only' checkbox unchecked by default", () => {
    renderFilters();
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).not.toBeChecked();
  });

  it("renders 'Has products only' checkbox checked when hasProductsFilter is true", () => {
    renderFilters({ hasProductsFilter: true });
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();
  });

  it("calls onHasProductsFilterChange when checkbox is toggled", () => {
    const onHasProductsFilterChange = jest.fn();
    renderFilters({ onHasProductsFilterChange });
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);
    expect(onHasProductsFilterChange).toHaveBeenCalledWith(true);
  });

  it("renders Clear all button disabled when activeCount is 0", () => {
    renderFilters({ activeCount: 0 });
    const clearButton = screen.getByRole("button", { name: /Clear all/i });
    expect(clearButton).toBeDisabled();
  });

  it("renders Clear all button enabled when activeCount > 0", () => {
    renderFilters({ activeCount: 2 });
    const clearButton = screen.getByRole("button", { name: /Clear all/i });
    expect(clearButton).not.toBeDisabled();
  });

  it("calls onClear when Clear all button is clicked", () => {
    const onClear = jest.fn();
    renderFilters({ activeCount: 1, onClear });
    fireEvent.click(screen.getByRole("button", { name: /Clear all/i }));
    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it("renders depth level options from uniqueDepths after opening dropdown", () => {
    renderFilters({ uniqueDepths: [0, 1, 2] });
    // MUI Select comboboxes have no accessible name — target by index (depth = second combobox)
    const comboboxes = screen.getAllByRole("combobox");
    fireEvent.mouseDown(comboboxes[1]);
    expect(screen.getByRole("option", { name: "Level 0" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Level 1" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Level 2" })).toBeInTheDocument();
  });

  it("renders no depth options when uniqueDepths is empty", () => {
    renderFilters({ uniqueDepths: [] });
    const comboboxes = screen.getAllByRole("combobox");
    fireEvent.mouseDown(comboboxes[1]);
    expect(
      screen.queryByRole("option", { name: /^Level \d+$/ })
    ).not.toBeInTheDocument();
  });
});
