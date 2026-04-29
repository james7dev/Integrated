// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0"
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import QRCodePrintPage from "../QRCodePrintPage";

// Mock QRCodeSVG component
jest.mock("qrcode.react", () => ({
  QRCodeSVG: ({ value, size }: { value: string; size: number }) => (
    <svg
      data-testid="qr-code-svg"
      data-value={value}
      data-size={size}
      width={size}
      height={size}
    >
      <text>{value}</text>
    </svg>
  )
}));

describe("QRCodePrintPage", () => {
  const mockOnClose = jest.fn();
  const defaultProps = {
    itemIds: ["ITEM-001", "ITEM-002", "ITEM-003"],
    productName: "Test Product",
    onClose: mockOnClose
  };

  // Mock window.print
  const originalPrint = window.print;

  beforeEach(() => {
    jest.clearAllMocks();
    window.print = jest.fn();
  });

  afterEach(() => {
    window.print = originalPrint;
  });

  const renderComponent = (props = defaultProps) => {
    return render(<QRCodePrintPage {...props} />);
  };

  describe("Rendering", () => {
    it("renders the page title with product name", () => {
      renderComponent();

      expect(
        screen.getByText(/QR Codes for Test Product/i)
      ).toBeInTheDocument();
    });

    it("renders Print QR Codes button", () => {
      renderComponent();

      expect(
        screen.getByRole("button", { name: /print qr codes/i })
      ).toBeInTheDocument();
    });

    it("renders close button", () => {
      renderComponent();

      const closeButtons = screen.getAllByRole("button");
      const closeButton = closeButtons.find((button) =>
        button.querySelector('[data-testid="CloseIcon"]')
      );

      expect(closeButton).toBeInTheDocument();
    });

    it("renders all QR codes for provided item IDs", () => {
      renderComponent();

      const qrCodes = screen.getAllByTestId("qr-code-svg");
      expect(qrCodes).toHaveLength(3);
    });

    it("renders each item ID below its QR code", () => {
      renderComponent();

      const itemIds = screen.getAllByText("ITEM-001");
      expect(itemIds.length).toBeGreaterThanOrEqual(1);

      const itemIds2 = screen.getAllByText("ITEM-002");
      expect(itemIds2.length).toBeGreaterThanOrEqual(1);

      const itemIds3 = screen.getAllByText("ITEM-003");
      expect(itemIds3.length).toBeGreaterThanOrEqual(1);
    });

    it("renders product name for each QR code", () => {
      renderComponent();

      const productNameElements = screen.getAllByText("Test Product");
      // Should be at least 3 (one for each item) + 1 in header
      expect(productNameElements.length).toBeGreaterThanOrEqual(3);
    });

    it("renders QR codes with correct size", () => {
      renderComponent();

      const qrCodes = screen.getAllByTestId("qr-code-svg");
      qrCodes.forEach((qrCode) => {
        expect(qrCode).toHaveAttribute("data-size", "150");
      });
    });

    it("renders QR codes with correct values", () => {
      renderComponent();

      const qrCodes = screen.getAllByTestId("qr-code-svg");
      expect(qrCodes[0]).toHaveAttribute("data-value", "ITEM-001");
      expect(qrCodes[1]).toHaveAttribute("data-value", "ITEM-002");
      expect(qrCodes[2]).toHaveAttribute("data-value", "ITEM-003");
    });
  });

  describe("Print Functionality", () => {
    it("calls window.print when Print button is clicked", () => {
      renderComponent();

      const printButton = screen.getByRole("button", {
        name: /print qr codes/i
      });
      fireEvent.click(printButton);

      expect(window.print).toHaveBeenCalledTimes(1);
    });

    it("renders Print button with PrintIcon", () => {
      renderComponent();

      const printButton = screen.getByRole("button", {
        name: /print qr codes/i
      });
      const icon = printButton.querySelector('[data-testid="PrintIcon"]');

      expect(icon).toBeInTheDocument();
    });
  });

  describe("Close Functionality", () => {
    it("calls onClose when close button is clicked", () => {
      renderComponent();

      const closeButtons = screen.getAllByRole("button");
      const closeButton = closeButtons.find((button) =>
        button.querySelector('[data-testid="CloseIcon"]')
      );

      if (closeButton) {
        fireEvent.click(closeButton);
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      }
    });
  });

  describe("Different Item Counts", () => {
    it("renders correctly with single item", () => {
      const singleItemProps = {
        itemIds: ["ITEM-001"],
        productName: "Single Product",
        onClose: mockOnClose
      };

      renderComponent(singleItemProps);

      const qrCodes = screen.getAllByTestId("qr-code-svg");
      expect(qrCodes).toHaveLength(1);

      const itemElements = screen.getAllByText("ITEM-001");
      expect(itemElements.length).toBeGreaterThanOrEqual(1);
    });

    it("renders correctly with many items", () => {
      const manyItemsProps = {
        itemIds: [
          "ITEM-001",
          "ITEM-002",
          "ITEM-003",
          "ITEM-004",
          "ITEM-005",
          "ITEM-006",
          "ITEM-007",
          "ITEM-008"
        ],
        productName: "Bulk Product",
        onClose: mockOnClose
      };

      renderComponent(manyItemsProps);

      const qrCodes = screen.getAllByTestId("qr-code-svg");
      expect(qrCodes).toHaveLength(8);
    });

    it("renders correctly with empty item list", () => {
      const emptyItemsProps = {
        itemIds: [],
        productName: "Empty Product",
        onClose: mockOnClose
      };

      renderComponent(emptyItemsProps);

      const qrCodes = screen.queryAllByTestId("qr-code-svg");
      expect(qrCodes).toHaveLength(0);
    });
  });

  describe("Grid Layout", () => {
    it("renders items in a grid container", () => {
      renderComponent();

      // Check that Grid container exists by looking for the MuiGrid-root class
      const gridContainer = screen
        .getAllByTestId("qr-code-svg")[0]
        .closest(".MuiGrid-container");

      expect(gridContainer).toBeTruthy();
    });

    it("renders each QR code in a Paper component", () => {
      renderComponent();

      const papers = document.querySelectorAll(".MuiPaper-root");
      // Should have one Paper per item
      expect(papers.length).toBe(3);
    });
  });

  describe("Content Display", () => {
    it("displays item ID with correct typography", () => {
      renderComponent();

      const itemIdElements = screen.getAllByText("ITEM-001");
      // Find the Typography element (not the SVG text)
      const typographyElement = itemIdElements.find((el) =>
        el.classList.contains("MuiTypography-body2")
      );

      expect(typographyElement).toBeInTheDocument();
      expect(typographyElement?.tagName).toBe("P");
      expect(typographyElement).toHaveClass("MuiTypography-body2");
    });

    it("displays product name with correct typography", () => {
      renderComponent();

      // Get all product name elements (excluding header)
      const productNameElements = screen.getAllByText("Test Product");
      const captionElement = productNameElements.find((el) =>
        el.classList.contains("MuiTypography-caption")
      );

      expect(captionElement).toBeInTheDocument();
    });
  });

  describe("Button Styling", () => {
    it("renders Print button as contained variant", () => {
      renderComponent();

      const printButton = screen.getByRole("button", {
        name: /print qr codes/i
      });
      expect(printButton).toHaveClass("MuiButton-contained");
    });

    it("renders close button as icon button", () => {
      renderComponent();

      const closeButtons = screen.getAllByRole("button");
      const closeButton = closeButtons.find((button) =>
        button.querySelector('[data-testid="CloseIcon"]')
      );

      expect(closeButton).toHaveClass("MuiIconButton-root");
    });
  });

  describe("Special Characters and Edge Cases", () => {
    it("handles item IDs with special characters", () => {
      const specialCharsProps = {
        itemIds: ["ITEM-001-A", "ITEM_002_B", "ITEM#003"],
        productName: "Special Product",
        onClose: mockOnClose
      };

      renderComponent(specialCharsProps);

      expect(screen.getAllByText("ITEM-001-A").length).toBeGreaterThanOrEqual(
        1
      );
      expect(screen.getAllByText("ITEM_002_B").length).toBeGreaterThanOrEqual(
        1
      );
      expect(screen.getAllByText("ITEM#003").length).toBeGreaterThanOrEqual(1);
    });

    it("handles long product names", () => {
      const longNameProps = {
        itemIds: ["ITEM-001"],
        productName:
          "Very Long Product Name That Should Still Display Correctly",
        onClose: mockOnClose
      };

      renderComponent(longNameProps);

      expect(
        screen.getByText(
          "Very Long Product Name That Should Still Display Correctly"
        )
      ).toBeInTheDocument();
    });

    it("handles long item IDs", () => {
      const longIdProps = {
        itemIds: ["VERY-LONG-ITEM-ID-12345678901234567890"],
        productName: "Test Product",
        onClose: mockOnClose
      };

      renderComponent(longIdProps);

      const longIdElements = screen.getAllByText(
        "VERY-LONG-ITEM-ID-12345678901234567890"
      );
      expect(longIdElements.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe("Print Summary", () => {
    it("renders print summary with total items count", () => {
      renderComponent();

      // The print summary is hidden by default but exists in the DOM
      expect(screen.getByText(/Total Items: 3/i)).toBeInTheDocument();
    });

    it("renders print summary with product name", () => {
      renderComponent();

      expect(screen.getByText(/Product: Test Product/i)).toBeInTheDocument();
    });

    it("updates print summary count based on item IDs length", () => {
      const props = {
        itemIds: ["ITEM-001", "ITEM-002", "ITEM-003", "ITEM-004", "ITEM-005"],
        productName: "Test Product",
        onClose: mockOnClose
      };

      renderComponent(props);

      expect(screen.getByText(/Total Items: 5/i)).toBeInTheDocument();
    });
  });

  describe("Component Props", () => {
    it("accepts and uses itemIds prop correctly", () => {
      const customProps = {
        itemIds: ["CUSTOM-001", "CUSTOM-002"],
        productName: "Custom Product",
        onClose: mockOnClose
      };

      renderComponent(customProps);

      expect(screen.getAllByText("CUSTOM-001").length).toBeGreaterThanOrEqual(
        1
      );
      expect(screen.getAllByText("CUSTOM-002").length).toBeGreaterThanOrEqual(
        1
      );
    });

    it("accepts and uses productName prop correctly", () => {
      const customProps = {
        itemIds: ["ITEM-001"],
        productName: "Custom Product Name",
        onClose: mockOnClose
      };

      renderComponent(customProps);

      expect(
        screen.getByText(/QR Codes for Custom Product Name/i)
      ).toBeInTheDocument();
    });

    it("accepts and uses onClose prop correctly", () => {
      const customOnClose = jest.fn();
      const customProps = {
        itemIds: ["ITEM-001"],
        productName: "Test Product",
        onClose: customOnClose
      };

      renderComponent(customProps);

      const closeButtons = screen.getAllByRole("button");
      const closeButton = closeButtons.find((button) =>
        button.querySelector('[data-testid="CloseIcon"]')
      );

      if (closeButton) {
        fireEvent.click(closeButton);
        expect(customOnClose).toHaveBeenCalledTimes(1);
      }
    });
  });

  describe("Multiple Interactions", () => {
    it("can print multiple times", () => {
      renderComponent();

      const printButton = screen.getByRole("button", {
        name: /print qr codes/i
      });

      fireEvent.click(printButton);
      fireEvent.click(printButton);
      fireEvent.click(printButton);

      expect(window.print).toHaveBeenCalledTimes(3);
    });

    it("does not trigger print when close button is clicked", () => {
      renderComponent();

      const closeButtons = screen.getAllByRole("button");
      const closeButton = closeButtons.find((button) =>
        button.querySelector('[data-testid="CloseIcon"]')
      );

      if (closeButton) {
        fireEvent.click(closeButton);
        expect(window.print).not.toHaveBeenCalled();
      }
    });
  });

  describe("Accessibility", () => {
    it("renders with accessible button labels", () => {
      renderComponent();

      expect(
        screen.getByRole("button", { name: /print qr codes/i })
      ).toBeInTheDocument();
    });

    it("has proper heading structure", () => {
      renderComponent();

      const heading = screen.getByText(/QR Codes for Test Product/i);
      expect(heading.tagName).toBe("H5");
    });
  });
});
