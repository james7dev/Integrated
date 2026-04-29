// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback
  })
}));

// Mock framer-motion to avoid animation issues in tests
jest.mock("framer-motion", () => ({
  motion: {
    div: (() => {
      const MotionDiv = React.forwardRef(
        (
          {
            children,
            ...props
          }: React.HTMLAttributes<HTMLDivElement> & {
            ref?: React.Ref<HTMLDivElement>;
          },
          ref
        ) => (
          <div ref={ref} {...props}>
            {children}
          </div>
        )
      );
      MotionDiv.displayName = "MotionDiv";
      return MotionDiv;
    })()
  }
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CategoryListToolbar, {
  CategoryListToolbarProps
} from "../CategoryListToolbar";

const theme = createTheme();

const defaultProps: CategoryListToolbarProps = {
  onAddCategory: jest.fn()
};

const renderToolbar = (props: Partial<CategoryListToolbarProps> = {}) =>
  render(
    <ThemeProvider theme={theme}>
      <CategoryListToolbar {...defaultProps} {...props} />
    </ThemeProvider>
  );

describe("CategoryListToolbar", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders correctly and matches snapshot", () => {
    const { asFragment } = renderToolbar();
    expect(asFragment()).toMatchSnapshot();
  });

  it("renders default title when no title prop is provided", () => {
    renderToolbar();
    expect(screen.getByText("Category list")).toBeInTheDocument();
  });

  it("renders custom title when title prop is provided", () => {
    renderToolbar({ title: "My Categories" });
    expect(screen.getByText("My Categories")).toBeInTheDocument();
  });

  it("renders Add new category button", () => {
    renderToolbar();
    expect(
      screen.getByRole("button", { name: /Add new category/i })
    ).toBeInTheDocument();
  });

  it("calls onAddCategory when Add new category button is clicked", () => {
    const onAddCategory = jest.fn();
    renderToolbar({ onAddCategory });
    fireEvent.click(screen.getByRole("button", { name: /Add new category/i }));
    expect(onAddCategory).toHaveBeenCalledTimes(1);
  });

  it("does not render Filters button when onOpenFilters is not provided", () => {
    renderToolbar();
    expect(
      screen.queryByRole("button", { name: /Filters/i })
    ).not.toBeInTheDocument();
  });

  it("renders Filters button when onOpenFilters is provided", () => {
    renderToolbar({ onOpenFilters: jest.fn() });
    expect(
      screen.getByRole("button", { name: /Filters/i })
    ).toBeInTheDocument();
  });

  it("calls onOpenFilters when Filters button is clicked", () => {
    const onOpenFilters = jest.fn();
    renderToolbar({ onOpenFilters });
    fireEvent.click(screen.getByRole("button", { name: /Filters/i }));
    expect(onOpenFilters).toHaveBeenCalledTimes(1);
  });

  it("renders correct aria-label with 0 active filters", () => {
    renderToolbar({ onOpenFilters: jest.fn(), filtersActiveCount: 0 });
    expect(
      screen.getByRole("button", { name: /Filters \(0 active filters\)/i })
    ).toBeInTheDocument();
  });

  it("renders correct aria-label with 1 active filter (singular)", () => {
    renderToolbar({ onOpenFilters: jest.fn(), filtersActiveCount: 1 });
    expect(
      screen.getByRole("button", { name: /Filters \(1 active filter\)/i })
    ).toBeInTheDocument();
  });

  it("renders correct aria-label with multiple active filters (plural)", () => {
    renderToolbar({ onOpenFilters: jest.fn(), filtersActiveCount: 3 });
    expect(
      screen.getByRole("button", { name: /Filters \(3 active filters\)/i })
    ).toBeInTheDocument();
  });

  it("renders children when provided", () => {
    renderToolbar({
      children: <span data-testid="custom-child">Custom</span>
    });
    expect(screen.getByTestId("custom-child")).toBeInTheDocument();
  });

  it("renders FilterListIcon inside Filters button", () => {
    renderToolbar({ onOpenFilters: jest.fn() });
    expect(screen.getByTestId("FilterListIcon")).toBeInTheDocument();
  });
});
