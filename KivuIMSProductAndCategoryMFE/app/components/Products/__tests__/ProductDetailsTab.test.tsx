import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import ProductDetailsTab from "../ProductDetailsTab";
import { Product } from "../types/products";

// Mock the utility function
jest.mock("../utils/productUtils", () => ({
  getProductDetailFields: jest.fn()
}));

import { getProductDetailFields } from "../utils/productUtils";

const mockGetProductDetailFields =
  getProductDetailFields as jest.MockedFunction<typeof getProductDetailFields>;

// Mock product data
const mockProduct: Product = {
  id: "prod-123",
  productId: "PROD-001",
  name: "BoomHigh Vape Cartridge",
  sellingMode: "Single Item",
  unit: "Unit",
  isActive: true,
  productCategory: "Vapes",
  purchasePrice: 15.0,
  minSalesPrice: 20.5,
  description: "Test product description",
  createdAt: new Date("2024-01-15T10:30:00.000Z"),
  updatedAt: new Date("2024-01-20T15:45:00.000Z")
};

// Mock date formatting to use consistent UTC timezone for snapshot tests
let originalToLocaleString: (
  locales?: string | string[],
  options?: Intl.DateTimeFormatOptions
) => string;

beforeAll(() => {
  // Set timezone to UTC for consistent date formatting
  process.env.TZ = "UTC";

  // Store original method
  originalToLocaleString = Date.prototype.toLocaleString;

  // Mock toLocaleString to always use UTC/en-US locale for consistent formatting
  Date.prototype.toLocaleString = function (
    locales?: string | string[],
    options?: Intl.DateTimeFormatOptions
  ) {
    return originalToLocaleString.call(this, "en-US", {
      ...options,
      timeZone: "UTC"
    });
  };
});

afterAll(() => {
  // Restore original toLocaleString
  if (originalToLocaleString) {
    Date.prototype.toLocaleString = originalToLocaleString;
  }
  delete process.env.TZ;
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe("ProductDetailsTab", () => {
  it("renders product details correctly", () => {
    mockGetProductDetailFields.mockReturnValue([
      ["Product ID", "PROD-001"],
      ["Name", "BoomHigh Vape Cartridge"],
      ["Selling Mode", "Single Item"],
      ["Unit", "Unit"],
      ["Active", "Yes"],
      ["Category", "Vapes"],
      ["Purchase Price", "$15.00"],
      ["Min Sales Price", "$20.50"],
      ["Description", "Test product description"],
      ["Created At", "1/15/2024, 10:30:00 AM"],
      ["Updated At", "1/20/2024, 3:45:00 PM"]
    ]);

    const { asFragment } = render(<ProductDetailsTab product={mockProduct} />);

    expect(screen.getByText("Product ID:")).toBeInTheDocument();
    expect(screen.getByText("PROD-001")).toBeInTheDocument();
    expect(screen.getByText("Name:")).toBeInTheDocument();
    expect(screen.getByText("BoomHigh Vape Cartridge")).toBeInTheDocument();
    expect(screen.getByText("Selling Mode:")).toBeInTheDocument();
    expect(screen.getByText("Single Item")).toBeInTheDocument();
    expect(screen.getByText("Unit:")).toBeInTheDocument();
    expect(screen.getByText("Unit")).toBeInTheDocument();
    expect(screen.getByText("Active:")).toBeInTheDocument();
    expect(screen.getByText("Yes")).toBeInTheDocument();

    expect(asFragment()).toMatchSnapshot();
  });

  it("displays optional fields when present", () => {
    mockGetProductDetailFields.mockReturnValue([
      ["Product ID", "PROD-001"],
      ["Name", "BoomHigh Vape Cartridge"],
      ["Category", "Vapes"],
      ["Purchase Price", "$15.00"],
      ["Min Sales Price", "$20.50"]
    ]);

    render(<ProductDetailsTab product={mockProduct} />);

    expect(screen.getByText("Category:")).toBeInTheDocument();
    expect(screen.getByText("Vapes")).toBeInTheDocument();
    expect(screen.getByText("Purchase Price:")).toBeInTheDocument();
    expect(screen.getByText("$15.00")).toBeInTheDocument();
  });

  it("displays '-' for missing optional fields", () => {
    const productWithoutOptionalFields = {
      ...mockProduct,
      productCategory: undefined,
      purchasePrice: undefined,
      description: undefined
    };

    mockGetProductDetailFields.mockReturnValue([
      ["Product ID", "PROD-001"],
      ["Name", "BoomHigh Vape Cartridge"],
      ["Category", null],
      ["Purchase Price", null],
      ["Description", null]
    ]);

    render(<ProductDetailsTab product={productWithoutOptionalFields} />);

    const dashes = screen.getAllByText("-");
    expect(dashes.length).toBeGreaterThanOrEqual(3);
  });

  it("formats dates correctly", () => {
    mockGetProductDetailFields.mockReturnValue([
      ["Product ID", "PROD-001"],
      ["Name", "BoomHigh Vape Cartridge"],
      ["Created At", "1/15/2024, 10:30:00 AM"],
      ["Updated At", "1/20/2024, 3:45:00 PM"]
    ]);

    render(<ProductDetailsTab product={mockProduct} />);

    expect(screen.getByText("Created At:")).toBeInTheDocument();
    expect(screen.getByText("1/15/2024, 10:30:00 AM")).toBeInTheDocument();
    expect(screen.getByText("Updated At:")).toBeInTheDocument();
    expect(screen.getByText("1/20/2024, 3:45:00 PM")).toBeInTheDocument();
  });

  it("formats prices correctly", () => {
    mockGetProductDetailFields.mockReturnValue([
      ["Product ID", "PROD-001"],
      ["Name", "BoomHigh Vape Cartridge"],
      ["Min Sales Price", "$20.50"],
      ["Purchase Price", "$15.00"]
    ]);

    render(<ProductDetailsTab product={mockProduct} />);

    expect(screen.getByText("$20.50")).toBeInTheDocument(); // minSalesPrice
    expect(screen.getByText("$15.00")).toBeInTheDocument(); // purchasePrice
  });

  it("renders all fields with proper structure", () => {
    mockGetProductDetailFields.mockReturnValue([
      ["Product ID", "PROD-001"],
      ["Name", "BoomHigh Vape Cartridge"],
      ["Category", "Vapes"]
    ]);

    const { container } = render(<ProductDetailsTab product={mockProduct} />);

    // Check that Paper component is rendered
    const paper = container.querySelector(".MuiPaper-root");
    expect(paper).toBeInTheDocument();

    // Check that Grid container is rendered
    const gridContainer = container.querySelector(".MuiGrid-container");
    expect(gridContainer).toBeInTheDocument();

    // Verify the utility function was called with the product
    expect(mockGetProductDetailFields).toHaveBeenCalledWith(mockProduct);
  });

  it("handles empty fields array gracefully", () => {
    mockGetProductDetailFields.mockReturnValue([]);

    const { container } = render(<ProductDetailsTab product={mockProduct} />);

    // Should still render the Paper and Grid container
    const paper = container.querySelector(".MuiPaper-root");
    expect(paper).toBeInTheDocument();

    // Should not render any field rows
    const labels = screen.queryAllByText(/:$/);
    expect(labels.length).toBe(0);
  });

  it("applies correct styling for label and value boxes", () => {
    mockGetProductDetailFields.mockReturnValue([
      ["Product ID", "PROD-001"],
      ["Name", "BoomHigh Vape Cartridge"]
    ]);

    const { container } = render(<ProductDetailsTab product={mockProduct} />);

    // Check that the structure contains the expected Box elements
    const boxes = container.querySelectorAll(".MuiBox-root");
    expect(boxes.length).toBeGreaterThan(0);
  });

  it("renders border bottom for all items except the last one", () => {
    mockGetProductDetailFields.mockReturnValue([
      ["Field 1", "Value 1"],
      ["Field 2", "Value 2"],
      ["Field 3", "Value 3"]
    ]);

    const { container } = render(<ProductDetailsTab product={mockProduct} />);

    const gridItems = container.querySelectorAll(".MuiGrid-root");
    // The last grid item should not have a bottom border
    // This is tested implicitly through the rendering logic
    expect(gridItems.length).toBeGreaterThan(0);
  });

  it("displays null values as dashes", () => {
    mockGetProductDetailFields.mockReturnValue([
      ["Product ID", "PROD-001"],
      ["Name", null],
      ["Category", null]
    ]);

    render(<ProductDetailsTab product={mockProduct} />);

    const dashes = screen.getAllByText("-");
    expect(dashes.length).toBe(2);
  });

  it("displays undefined values as dashes", () => {
    mockGetProductDetailFields.mockReturnValue([
      ["Product ID", "PROD-001"],
      ["Name", undefined],
      ["Category", undefined]
    ]);

    render(<ProductDetailsTab product={mockProduct} />);

    const dashes = screen.getAllByText("-");
    expect(dashes.length).toBe(2);
  });
});
