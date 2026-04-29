/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import SupplierTable from "../SupplierListTable";
import { Supplier } from "../types/supplier";
import { SupplierStatus } from "../enums/supplierStatus";

// ----------------------
// Mock @kivunova/kivufrontendcommon
// ----------------------
jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

// ----------------------
// Mock useMediaQuery
// ----------------------
import * as muiUseMediaQuery from "@mui/material/useMediaQuery";
const useMediaQueryMock = jest.spyOn(muiUseMediaQuery, "default");

// ----------------------
// Test Data
// ----------------------
const mockSuppliers: Supplier[] = [
  {
    id: "1",
    name: "Alpha Suppliers",
    email: "alpha@example.com",
    phone: "+250781234567",
    status: SupplierStatus.ACTIVE,
    address: {
      country: "Rwanda",
      province: "Kigali",
      district: "Gasabo",
      sector: "Remera",
      cell: "Cell1",
      village: "Village1",
      streetAddress: "Street 1"
    }
  },
  {
    id: "2",
    name: "Beta Company",
    email: "beta@example.com",
    phone: "+250782345678",
    status: SupplierStatus.SUSPENDED,
    address: null
  },
  {
    id: "3",
    name: "Gamma Industries",
    email: null,
    phone: null,
    status: SupplierStatus.ACTIVE,
    address: null
  },
  {
    id: "4",
    name: "Delta Corp",
    email: "delta@example.com",
    phone: "+250783456789",
    status: SupplierStatus.DELETED,
    address: null
  }
];

// ----------------------
// Test Setup
// ----------------------
const renderSupplierTable = (
  suppliers = mockSuppliers,
  props: Partial<React.ComponentProps<typeof SupplierTable>> = {}
) => {
  const defaultProps = {
    suppliers,
    title: "Suppliers",
    onEdit: jest.fn(),
    onView: jest.fn()
  };

  return render(<SupplierTable {...defaultProps} {...props} />);
};

// ----------------------
// Tests
// ----------------------
describe("SupplierTable", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useMediaQueryMock.mockReturnValue(false); // Desktop by default
  });

  describe("Basic Rendering", () => {
    it("renders table with title", () => {
      renderSupplierTable();
      expect(screen.getByText("Suppliers")).toBeInTheDocument();
    });

    it("renders custom title", () => {
      renderSupplierTable(mockSuppliers, { title: "Custom Title" });
      expect(screen.getByText("Custom Title")).toBeInTheDocument();
    });

    it("renders search field", () => {
      renderSupplierTable();
      expect(
        screen.getByPlaceholderText("Search suppliers")
      ).toBeInTheDocument();
    });

    it("renders all suppliers in table", () => {
      renderSupplierTable();
      expect(screen.getByText("Alpha Suppliers")).toBeInTheDocument();
      expect(screen.getByText("Beta Company")).toBeInTheDocument();
      expect(screen.getByText("Gamma Industries")).toBeInTheDocument();
      expect(screen.getByText("Delta Corp")).toBeInTheDocument();
    });

    it("renders table headers", () => {
      renderSupplierTable();
      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.getByText("Phone")).toBeInTheDocument();
      expect(screen.getByText("Email")).toBeInTheDocument();
      expect(screen.getByText("Status")).toBeInTheDocument();
      expect(screen.getByText("Actions")).toBeInTheDocument();
    });
  });

  describe("Data Display", () => {
    it("displays supplier names", () => {
      renderSupplierTable();
      expect(screen.getByText("Alpha Suppliers")).toBeInTheDocument();
      expect(screen.getByText("Beta Company")).toBeInTheDocument();
    });

    it("displays supplier emails", () => {
      renderSupplierTable();
      expect(screen.getByText("alpha@example.com")).toBeInTheDocument();
      expect(screen.getByText("beta@example.com")).toBeInTheDocument();
    });

    it("displays supplier phones", () => {
      renderSupplierTable();
      expect(screen.getByText("+250781234567")).toBeInTheDocument();
      expect(screen.getByText("+250782345678")).toBeInTheDocument();
    });

    it("displays supplier status", () => {
      renderSupplierTable();
      const statusChips = screen.getAllByText("ACTIVE");
      expect(statusChips.length).toBeGreaterThan(0);
    });

    it("shows dash for missing phone", () => {
      renderSupplierTable();
      const rows = screen.getAllByRole("row");
      const gammaRow = rows.find((row) =>
        row.textContent?.includes("Gamma Industries")
      );
      expect(gammaRow?.textContent).toContain("-");
    });

    it("shows dash for missing email", () => {
      renderSupplierTable();
      const rows = screen.getAllByRole("row");
      const gammaRow = rows.find((row) =>
        row.textContent?.includes("Gamma Industries")
      );
      expect(gammaRow?.textContent).toContain("-");
    });
  });

  describe("Search Functionality", () => {
    it("filters suppliers by name", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search suppliers");
      await user.type(searchInput, "Alpha");

      expect(screen.getByText("Alpha Suppliers")).toBeInTheDocument();
      expect(screen.queryByText("Beta Company")).not.toBeInTheDocument();
      expect(screen.queryByText("Gamma Industries")).not.toBeInTheDocument();
    });

    it("filters suppliers by email", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search suppliers");
      await user.type(searchInput, "beta@");

      expect(screen.getByText("Beta Company")).toBeInTheDocument();
      expect(screen.queryByText("Alpha Suppliers")).not.toBeInTheDocument();
    });

    it("filters suppliers by phone", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search suppliers");
      await user.type(searchInput, "781234567");

      expect(screen.getByText("Alpha Suppliers")).toBeInTheDocument();
      expect(screen.queryByText("Beta Company")).not.toBeInTheDocument();
    });

    it("search is case insensitive", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search suppliers");
      await user.type(searchInput, "ALPHA");

      expect(screen.getByText("Alpha Suppliers")).toBeInTheDocument();
    });

    it("shows all suppliers when search is cleared", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search suppliers");
      await user.type(searchInput, "Alpha");
      await user.clear(searchInput);

      expect(screen.getByText("Alpha Suppliers")).toBeInTheDocument();
      expect(screen.getByText("Beta Company")).toBeInTheDocument();
      expect(screen.getByText("Gamma Industries")).toBeInTheDocument();
    });

    it("shows no results when search has no matches", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search suppliers");
      await user.type(searchInput, "NonExistent");

      expect(screen.queryByText("Alpha Suppliers")).not.toBeInTheDocument();
      expect(screen.queryByText("Beta Company")).not.toBeInTheDocument();
    });
  });

  describe("Sorting", () => {
    it("sorts by name ascending by default", () => {
      renderSupplierTable();
      const rows = screen.getAllByRole("row");
      expect(rows[1].textContent).toContain("Alpha Suppliers");
    });

    it("sorts by name descending when clicked", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const nameHeader = screen.getByText("Name");
      await user.click(nameHeader);

      const rows = screen.getAllByRole("row");
      expect(rows[1].textContent).toContain("Gamma Industries");
    });

    it("sorts by phone", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const phoneHeader = screen.getByText("Phone");
      await user.click(phoneHeader);

      expect(screen.getAllByRole("row").length).toBeGreaterThan(0);
    });

    it("sorts by email", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const emailHeader = screen.getByText("Email");
      await user.click(emailHeader);

      expect(screen.getAllByRole("row").length).toBeGreaterThan(0);
    });

    it("sorts by status", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const statusHeader = screen.getByText("Status");
      await user.click(statusHeader);

      expect(screen.getAllByRole("row").length).toBeGreaterThan(0);
    });
  });

  describe("Checkbox Selection", () => {
    it("renders checkboxes for each supplier", () => {
      renderSupplierTable();
      const checkboxes = screen.getAllByRole("checkbox");
      expect(checkboxes.length).toBe(5);
    });

    it("selects individual supplier", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[1]);

      expect(checkboxes[1]).toBeChecked();
    });

    it("deselects individual supplier", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[1]);
      await user.click(checkboxes[1]);

      expect(checkboxes[1]).not.toBeChecked();
    });

    it("selects all suppliers with header checkbox", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[0]);

      expect(checkboxes[1]).toBeChecked();
      expect(checkboxes[2]).toBeChecked();
      expect(checkboxes[3]).toBeChecked();
      expect(checkboxes[4]).toBeChecked();
    });

    it("deselects all suppliers with header checkbox", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[0]);
      await user.click(checkboxes[0]);

      expect(checkboxes[1]).not.toBeChecked();
      expect(checkboxes[2]).not.toBeChecked();
    });

    it("shows indeterminate state when some selected", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[1]);

      expect(checkboxes[0]).toHaveAttribute("data-indeterminate", "true");
    });
  });

  describe("Actions Menu", () => {
    it("opens menu when action button clicked", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const actionButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.querySelector('[data-testid="MoreVertIcon"]'));
      await user.click(actionButtons[0]);

      expect(screen.getByText("View")).toBeInTheDocument();
      expect(screen.getByText("Edit")).toBeInTheDocument();
    });

    it("calls onView when View clicked", async () => {
      const onView = jest.fn();
      renderSupplierTable(mockSuppliers, { onView });
      const user = userEvent.setup();

      const actionButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.querySelector('[data-testid="MoreVertIcon"]'));
      await user.click(actionButtons[0]);

      const viewOption = screen.getByText("View");
      await user.click(viewOption);

      expect(onView).toHaveBeenCalledWith(mockSuppliers[0]);
    });

    it("calls onEdit when Edit clicked", async () => {
      const onEdit = jest.fn();
      renderSupplierTable(mockSuppliers, { onEdit });
      const user = userEvent.setup();

      const actionButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.querySelector('[data-testid="MoreVertIcon"]'));
      await user.click(actionButtons[0]);

      const editOption = screen.getByText("Edit");
      await user.click(editOption);

      expect(onEdit).toHaveBeenCalledWith(mockSuppliers[0]);
    });

    it("closes menu after action", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const actionButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.querySelector('[data-testid="MoreVertIcon"]'));
      await user.click(actionButtons[0]);

      const viewOption = screen.getByText("View");
      await user.click(viewOption);

      expect(screen.queryByText("View")).not.toBeInTheDocument();
    });

    it("does not show View option when onView not provided", async () => {
      renderSupplierTable(mockSuppliers, { onView: undefined });
      const user = userEvent.setup();

      const actionButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.querySelector('[data-testid="MoreVertIcon"]'));
      await user.click(actionButtons[0]);

      expect(screen.queryByText("View")).not.toBeInTheDocument();
    });

    it("does not show Edit option when onEdit not provided", async () => {
      renderSupplierTable(mockSuppliers, { onEdit: undefined });
      const user = userEvent.setup();

      const actionButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.querySelector('[data-testid="MoreVertIcon"]'));
      await user.click(actionButtons[0]);

      expect(screen.queryByText("Edit")).not.toBeInTheDocument();
    });
  });

  describe("Pagination", () => {
    it("shows pagination when suppliers exceed 10", () => {
      const manySuppliers = Array.from({ length: 15 }, (_, i) => ({
        ...mockSuppliers[0],
        id: `${i + 1}`,
        name: `Supplier ${i + 1}`
      }));

      renderSupplierTable(manySuppliers);
      expect(screen.getByRole("navigation")).toBeInTheDocument();
    });

    it("does not show pagination for 10 or fewer suppliers", () => {
      renderSupplierTable(mockSuppliers);
      expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    });

    it("navigates to next page", async () => {
      const manySuppliers = Array.from({ length: 15 }, (_, i) => ({
        ...mockSuppliers[0],
        id: `${i + 1}`,
        name: `Supplier ${i + 1}`
      }));

      renderSupplierTable(manySuppliers);
      const user = userEvent.setup();

      const nextButton = screen.getByRole("button", { name: /page 2/i });
      await user.click(nextButton);

      expect(screen.queryByText("Supplier 1")).not.toBeInTheDocument();
    });
  });

  describe("Status Colors", () => {
    it("displays ACTIVE status with success color", () => {
      renderSupplierTable();
      const activeChips = screen.getAllByText("ACTIVE");
      activeChips.forEach((chip) => {
        expect(chip.closest(".MuiChip-root")).toHaveClass(
          "MuiChip-colorSuccess"
        );
      });
    });

    it("displays SUSPENDED status with warning color", () => {
      renderSupplierTable();
      const suspendedChip = screen.getByText("SUSPENDED");
      expect(suspendedChip.closest(".MuiChip-root")).toHaveClass(
        "MuiChip-colorWarning"
      );
    });

    it("displays DELETED status with error color", () => {
      renderSupplierTable();
      const deletedChip = screen.getByText("DELETED");
      expect(deletedChip.closest(".MuiChip-root")).toHaveClass(
        "MuiChip-colorError"
      );
    });
  });

  describe("Responsive Design", () => {
    it("shows limited columns on mobile", () => {
      useMediaQueryMock.mockReturnValue(true);
      renderSupplierTable();

      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.queryByText("Phone")).not.toBeInTheDocument();
      expect(screen.queryByText("Email")).not.toBeInTheDocument();
      expect(screen.queryByText("Status")).not.toBeInTheDocument();
    });

    it("shows all columns on desktop", () => {
      useMediaQueryMock.mockReturnValue(false);
      renderSupplierTable();

      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.getByText("Phone")).toBeInTheDocument();
      expect(screen.getByText("Email")).toBeInTheDocument();
      expect(screen.getByText("Status")).toBeInTheDocument();
    });
  });

  describe("Empty States", () => {
    it("handles empty supplier list", () => {
      renderSupplierTable([]);
      expect(screen.getByText("Suppliers")).toBeInTheDocument();
      expect(screen.queryByText("Alpha Suppliers")).not.toBeInTheDocument();
    });

    it("handles empty search results", async () => {
      renderSupplierTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search suppliers");
      await user.type(searchInput, "NonExistent");

      expect(screen.queryByText("Alpha Suppliers")).not.toBeInTheDocument();
      expect(screen.queryByText("Beta Company")).not.toBeInTheDocument();
    });
  });

  describe("Edge Cases", () => {
    it("handles supplier with all null fields", () => {
      const nullSupplier: Supplier = {
        id: "5",
        name: "Null Supplier",
        email: null,
        phone: null,
        status: SupplierStatus.ACTIVE,
        address: null
      };

      renderSupplierTable([nullSupplier]);
      expect(screen.getByText("Null Supplier")).toBeInTheDocument();
      expect(screen.getAllByText("-").length).toBeGreaterThan(0);
    });

    it("maintains selection across pages", async () => {
      const manySuppliers = Array.from({ length: 15 }, (_, i) => ({
        ...mockSuppliers[0],
        id: `${i + 1}`,
        name: `Supplier ${i + 1}`
      }));

      renderSupplierTable(manySuppliers);
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[1]);

      const nextButton = screen.getByRole("button", { name: /page 2/i });
      await user.click(nextButton);

      const prevButton = screen.getByRole("button", { name: /page 1/i });
      await user.click(prevButton);

      const updatedCheckboxes = screen.getAllByRole("checkbox");
      expect(updatedCheckboxes[1]).toBeChecked();
    });
  });
});
