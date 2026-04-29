// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
}));

jest.mock("../../../common/BrandButton/BrandButton", () => ({
  __esModule: true,
  default: ({
    children,
    onClick,
    disabled
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
  }) => (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import SalesOrderListToolbar from "../SalesOrderListToolbar";

const mockOnNewOrder = jest.fn();
const mockOnSearchChange = jest.fn();

const renderComponent = (
  props: Partial<React.ComponentProps<typeof SalesOrderListToolbar>> = {}
) => render(<SalesOrderListToolbar onNewOrder={mockOnNewOrder} {...props} />);

describe("SalesOrderListToolbar", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the default title when no title prop is provided", () => {
    renderComponent();

    expect(screen.getByText("Sales Orders")).toBeInTheDocument();
  });

  it("renders a custom title when provided", () => {
    renderComponent({ title: "My Custom Title" });

    expect(screen.getByText("My Custom Title")).toBeInTheDocument();
  });

  it("renders the New Order button", () => {
    renderComponent();

    expect(
      screen.getByRole("button", { name: /New Order/i })
    ).toBeInTheDocument();
  });

  it("calls onNewOrder when New Order button is clicked", () => {
    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: /New Order/i }));

    expect(mockOnNewOrder).toHaveBeenCalledTimes(1);
  });

  it("disables the New Order button when isNewOrderLoading is true", () => {
    renderComponent({ isNewOrderLoading: true });

    expect(screen.getByRole("button", { name: /New Order/i })).toBeDisabled();
  });

  it("does not render the search field when onSearchChange is not provided", () => {
    renderComponent();

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("renders the search field when onSearchChange is provided", () => {
    renderComponent({ onSearchChange: mockOnSearchChange });

    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("renders the default search placeholder when none is provided", () => {
    renderComponent({ onSearchChange: mockOnSearchChange });

    expect(
      screen.getByPlaceholderText("Search by order number, customer, or status")
    ).toBeInTheDocument();
  });

  it("renders a custom search placeholder when provided", () => {
    renderComponent({
      onSearchChange: mockOnSearchChange,
      searchPlaceholder: "Search orders..."
    });

    expect(screen.getByPlaceholderText("Search orders...")).toBeInTheDocument();
  });

  it("calls onSearchChange with the input value when typing", () => {
    renderComponent({ onSearchChange: mockOnSearchChange });

    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "SO-001" }
    });

    expect(mockOnSearchChange).toHaveBeenCalledWith("SO-001");
  });

  it("renders the current searchValue in the input", () => {
    renderComponent({
      onSearchChange: mockOnSearchChange,
      searchValue: "SO-042"
    });

    expect(screen.getByRole("textbox")).toHaveValue("SO-042");
  });

  it("renders children when provided", () => {
    renderComponent({
      children: <span data-testid="toolbar-child">Filter</span>
    });

    expect(screen.getByTestId("toolbar-child")).toBeInTheDocument();
  });
});
