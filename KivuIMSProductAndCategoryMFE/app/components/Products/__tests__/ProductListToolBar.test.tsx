import React from "react";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  KivuI18nContext: React.createContext({}),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

jest.mock("framer-motion", () => {
  const MotionDiv = React.forwardRef(
    (
      { children, ...props }: React.HTMLAttributes<HTMLDivElement>,
      ref: React.Ref<HTMLDivElement>
    ) => (
      <div ref={ref} {...props}>
        {children}
      </div>
    )
  );
  MotionDiv.displayName = "MotionDiv";
  return { motion: { div: MotionDiv } };
});

import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import ProductListToolbar from "../ProductListToolbar";

describe("ProductListToolbar", () => {
  const mockOnOpenFilters = jest.fn();
  const mockOnAddProduct = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Rendering", () => {
    it("renders the default translated title when no title prop is provided", () => {
      render(<ProductListToolbar onAddProduct={mockOnAddProduct} />);

      expect(screen.getByText("Products List")).toBeInTheDocument();
    });

    it("renders a custom title when provided via prop", () => {
      render(
        <ProductListToolbar
          title="My Custom Title"
          onAddProduct={mockOnAddProduct}
        />
      );

      expect(screen.getByText("My Custom Title")).toBeInTheDocument();
    });

    it("renders the Filters button with translated label", () => {
      render(<ProductListToolbar onAddProduct={mockOnAddProduct} />);

      expect(
        screen.getByRole("button", { name: /filters/i })
      ).toBeInTheDocument();
    });

    it("renders the Add New Product button with translated label", () => {
      render(<ProductListToolbar onAddProduct={mockOnAddProduct} />);

      expect(
        screen.getByRole("button", { name: /add new product/i })
      ).toBeInTheDocument();
    });

    it("renders children when provided", () => {
      render(
        <ProductListToolbar onAddProduct={mockOnAddProduct}>
          <button>Export</button>
        </ProductListToolbar>
      );

      expect(
        screen.getByRole("button", { name: /export/i })
      ).toBeInTheDocument();
    });

    it("does not render children when not provided", () => {
      render(<ProductListToolbar onAddProduct={mockOnAddProduct} />);
      // Only the two built-in buttons should be present
      expect(screen.getAllByRole("button")).toHaveLength(2);
    });
  });

  describe("Interactions", () => {
    it("calls onOpenFilters when Filters button is clicked", () => {
      render(
        <ProductListToolbar
          onOpenFilters={mockOnOpenFilters}
          onAddProduct={mockOnAddProduct}
        />
      );

      fireEvent.click(screen.getByRole("button", { name: /filters/i }));

      expect(mockOnOpenFilters).toHaveBeenCalledTimes(1);
    });

    it("calls onAddProduct when Add New Product button is clicked", () => {
      render(<ProductListToolbar onAddProduct={mockOnAddProduct} />);

      fireEvent.click(screen.getByRole("button", { name: /add new product/i }));

      expect(mockOnAddProduct).toHaveBeenCalledTimes(1);
    });

    it("does not throw when onOpenFilters is not provided and Filters button is clicked", () => {
      render(<ProductListToolbar onAddProduct={mockOnAddProduct} />);

      expect(() =>
        fireEvent.click(screen.getByRole("button", { name: /filters/i }))
      ).not.toThrow();
    });
  });

  describe("Responsive Layout", () => {
    it("renders in desktop layout by default (isMobile=false)", () => {
      const { container } = render(
        <ProductListToolbar onAddProduct={mockOnAddProduct} />
      );

      const flexBoxes = container.querySelectorAll(
        '[style*="flex-direction: row"], .MuiBox-root'
      );
      expect(flexBoxes.length).toBeGreaterThan(0);
    });

    it("renders in mobile layout when isMobile=true", () => {
      render(
        <ProductListToolbar onAddProduct={mockOnAddProduct} isMobile={true} />
      );

      expect(screen.getByText("Products List")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /filters/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /add new product/i })
      ).toBeInTheDocument();
    });
  });

  describe("Accessibility", () => {
    it("Filters button has aria-haspopup attribute", () => {
      render(<ProductListToolbar onAddProduct={mockOnAddProduct} />);

      const filtersButton = screen.getByRole("button", { name: /filters/i });
      expect(filtersButton).toHaveAttribute("aria-haspopup", "true");
    });
  });
});
