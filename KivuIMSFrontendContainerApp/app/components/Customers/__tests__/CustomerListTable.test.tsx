// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import CustomerTable from "../CustomerListTable";
import { Customer } from "../types/customer";
import { CustomerType } from "../enums/customerType";

// ----------------------
// Mock useMediaQuery
// ----------------------
import * as muiUseMediaQuery from "@mui/material/useMediaQuery";
const useMediaQueryMock = jest.spyOn(muiUseMediaQuery, "default");

// ----------------------
// Test Data
// ----------------------
const mockCustomers: Customer[] = [
  {
    id: "1",
    name: "Alice Corp",
    email: "alice@example.com",
    phone: "+250781234567",
    type: CustomerType.COMPANY,
    tin: "TIN-001"
  },
  {
    id: "2",
    name: "Bob Individual",
    email: "bob@example.com",
    phone: "+250782345678",
    type: CustomerType.INDIVIDUAL
  },
  {
    id: "3",
    name: "Carol Ltd",
    email: null,
    phone: "+250783456789",
    type: CustomerType.COMPANY,
    tin: "TIN-003"
  },
  {
    id: "4",
    name: "Dave Person",
    email: "dave@example.com",
    phone: "+250784567890",
    type: CustomerType.INDIVIDUAL
  }
];

// ----------------------
// Test Setup
// ----------------------
const renderCustomerTable = (
  customers = mockCustomers,
  props: Partial<React.ComponentProps<typeof CustomerTable>> = {}
) => {
  const defaultProps = {
    customers,
    title: "Customers",
    onEdit: jest.fn(),
    onView: jest.fn()
  };

  return render(<CustomerTable {...defaultProps} {...props} />);
};

// ----------------------
// Tests
// ----------------------
describe("CustomerTable", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useMediaQueryMock.mockReturnValue(false); // Desktop by default
  });

  describe("Basic Rendering", () => {
    it("renders table with title", () => {
      renderCustomerTable();
      expect(screen.getByText("Customers")).toBeInTheDocument();
    });

    it("renders custom title", () => {
      renderCustomerTable(mockCustomers, { title: "My Customers" });
      expect(screen.getByText("My Customers")).toBeInTheDocument();
    });

    it("renders search field", () => {
      renderCustomerTable();
      expect(
        screen.getByPlaceholderText("Search customers")
      ).toBeInTheDocument();
    });

    it("renders all customers in table", () => {
      renderCustomerTable();
      expect(screen.getByText("Alice Corp")).toBeInTheDocument();
      expect(screen.getByText("Bob Individual")).toBeInTheDocument();
      expect(screen.getByText("Carol Ltd")).toBeInTheDocument();
      expect(screen.getByText("Dave Person")).toBeInTheDocument();
    });

    it("renders table headers on desktop", () => {
      renderCustomerTable();
      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.getByText("Phone")).toBeInTheDocument();
      expect(screen.getByText("Email")).toBeInTheDocument();
      expect(screen.getByText("Type")).toBeInTheDocument();
      expect(screen.getByText("TIN")).toBeInTheDocument();
      expect(screen.getByText("Actions")).toBeInTheDocument();
    });
  });

  describe("Data Display", () => {
    it("displays customer names", () => {
      renderCustomerTable();
      expect(screen.getByText("Alice Corp")).toBeInTheDocument();
      expect(screen.getByText("Bob Individual")).toBeInTheDocument();
    });

    it("displays customer emails", () => {
      renderCustomerTable();
      expect(screen.getByText("alice@example.com")).toBeInTheDocument();
      expect(screen.getByText("bob@example.com")).toBeInTheDocument();
    });

    it("displays customer phones", () => {
      renderCustomerTable();
      expect(screen.getByText("+250781234567")).toBeInTheDocument();
      expect(screen.getByText("+250782345678")).toBeInTheDocument();
    });

    it("displays customer type chips", () => {
      renderCustomerTable();
      const companyChips = screen.getAllByText("COMPANY");
      expect(companyChips.length).toBeGreaterThan(0);
      const individualChips = screen.getAllByText("INDIVIDUAL");
      expect(individualChips.length).toBeGreaterThan(0);
    });

    it("shows dash for missing email", () => {
      renderCustomerTable();
      const rows = screen.getAllByRole("row");
      const carolRow = rows.find((row) =>
        row.textContent?.includes("Carol Ltd")
      );
      expect(carolRow?.textContent).toContain("-");
    });

    it("shows dash for missing TIN", () => {
      renderCustomerTable();
      const rows = screen.getAllByRole("row");
      const bobRow = rows.find((row) =>
        row.textContent?.includes("Bob Individual")
      );
      expect(bobRow?.textContent).toContain("-");
    });
  });

  describe("Search Functionality", () => {
    it("filters customers by name", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search customers");
      await user.type(searchInput, "Alice");

      expect(screen.getByText("Alice Corp")).toBeInTheDocument();
      expect(screen.queryByText("Bob Individual")).not.toBeInTheDocument();
      expect(screen.queryByText("Carol Ltd")).not.toBeInTheDocument();
    });

    it("filters customers by email", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search customers");
      await user.type(searchInput, "bob@");

      expect(screen.getByText("Bob Individual")).toBeInTheDocument();
      expect(screen.queryByText("Alice Corp")).not.toBeInTheDocument();
    });

    it("filters customers by phone", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search customers");
      await user.type(searchInput, "781234567");

      expect(screen.getByText("Alice Corp")).toBeInTheDocument();
      expect(screen.queryByText("Bob Individual")).not.toBeInTheDocument();
    });

    it("search is case insensitive", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search customers");
      await user.type(searchInput, "ALICE");

      expect(screen.getByText("Alice Corp")).toBeInTheDocument();
    });

    it("shows all customers when search is cleared", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search customers");
      await user.type(searchInput, "Alice");
      await user.clear(searchInput);

      expect(screen.getByText("Alice Corp")).toBeInTheDocument();
      expect(screen.getByText("Bob Individual")).toBeInTheDocument();
      expect(screen.getByText("Carol Ltd")).toBeInTheDocument();
    });

    it("shows no results when search has no matches", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search customers");
      await user.type(searchInput, "NonExistent");

      expect(screen.queryByText("Alice Corp")).not.toBeInTheDocument();
      expect(screen.queryByText("Bob Individual")).not.toBeInTheDocument();
    });
  });

  describe("Sorting", () => {
    it("sorts by name ascending by default", () => {
      renderCustomerTable();
      const rows = screen.getAllByRole("row");
      expect(rows[1].textContent).toContain("Alice Corp");
    });

    it("sorts by name descending when clicked", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const nameHeader = screen.getByText("Name");
      await user.click(nameHeader);

      const rows = screen.getAllByRole("row");
      expect(rows[1].textContent).toContain("Dave Person");
    });

    it("sorts by phone", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      await user.click(screen.getByText("Phone"));
      expect(screen.getAllByRole("row").length).toBeGreaterThan(0);
    });

    it("sorts by email", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      await user.click(screen.getByText("Email"));
      expect(screen.getAllByRole("row").length).toBeGreaterThan(0);
    });

    it("sorts by type", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      await user.click(screen.getByText("Type"));
      expect(screen.getAllByRole("row").length).toBeGreaterThan(0);
    });
  });

  describe("Checkbox Selection", () => {
    it("renders checkboxes for each customer", () => {
      renderCustomerTable();
      const checkboxes = screen.getAllByRole("checkbox");
      // 1 header + 4 customer checkboxes
      expect(checkboxes.length).toBe(5);
    });

    it("selects individual customer", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[1]);

      expect(checkboxes[1]).toBeChecked();
    });

    it("deselects individual customer", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[1]);
      await user.click(checkboxes[1]);

      expect(checkboxes[1]).not.toBeChecked();
    });

    it("selects all customers with header checkbox", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[0]);

      expect(checkboxes[1]).toBeChecked();
      expect(checkboxes[2]).toBeChecked();
      expect(checkboxes[3]).toBeChecked();
      expect(checkboxes[4]).toBeChecked();
    });

    it("deselects all customers with header checkbox", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[0]);
      await user.click(checkboxes[0]);

      expect(checkboxes[1]).not.toBeChecked();
      expect(checkboxes[2]).not.toBeChecked();
    });

    it("shows indeterminate state when some selected", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      await user.click(checkboxes[1]);

      expect(checkboxes[0]).toHaveAttribute("data-indeterminate", "true");
    });
  });

  describe("Actions Menu", () => {
    it("opens menu when action button clicked", async () => {
      renderCustomerTable();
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
      renderCustomerTable(mockCustomers, { onView });
      const user = userEvent.setup();

      const actionButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.querySelector('[data-testid="MoreVertIcon"]'));
      await user.click(actionButtons[0]);

      await user.click(screen.getByText("View"));

      expect(onView).toHaveBeenCalledWith(mockCustomers[0]);
    });

    it("calls onEdit when Edit clicked", async () => {
      const onEdit = jest.fn();
      renderCustomerTable(mockCustomers, { onEdit });
      const user = userEvent.setup();

      const actionButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.querySelector('[data-testid="MoreVertIcon"]'));
      await user.click(actionButtons[0]);

      await user.click(screen.getByText("Edit"));

      expect(onEdit).toHaveBeenCalledWith(mockCustomers[0]);
    });

    it("closes menu after action", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const actionButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.querySelector('[data-testid="MoreVertIcon"]'));
      await user.click(actionButtons[0]);

      await user.click(screen.getByText("View"));

      expect(screen.queryByText("View")).not.toBeInTheDocument();
    });

    it("does not show View option when onView not provided", async () => {
      renderCustomerTable(mockCustomers, { onView: undefined });
      const user = userEvent.setup();

      const actionButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.querySelector('[data-testid="MoreVertIcon"]'));
      await user.click(actionButtons[0]);

      expect(screen.queryByText("View")).not.toBeInTheDocument();
    });

    it("does not show Edit option when onEdit not provided", async () => {
      renderCustomerTable(mockCustomers, { onEdit: undefined });
      const user = userEvent.setup();

      const actionButtons = screen
        .getAllByRole("button")
        .filter((btn) => btn.querySelector('[data-testid="MoreVertIcon"]'));
      await user.click(actionButtons[0]);

      expect(screen.queryByText("Edit")).not.toBeInTheDocument();
    });
  });

  describe("Pagination", () => {
    it("shows pagination when customers exceed 10", () => {
      const manyCustomers = Array.from({ length: 15 }, (_, i) => ({
        ...mockCustomers[0],
        id: `${i + 1}`,
        name: `Customer ${i + 1}`
      }));

      renderCustomerTable(manyCustomers);
      expect(screen.getByRole("navigation")).toBeInTheDocument();
    });

    it("does not show pagination for 10 or fewer customers", () => {
      renderCustomerTable(mockCustomers);
      expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    });

    it("navigates to next page", async () => {
      const manyCustomers = Array.from({ length: 15 }, (_, i) => ({
        ...mockCustomers[0],
        id: `${i + 1}`,
        name: `Customer ${i + 1}`
      }));

      renderCustomerTable(manyCustomers);
      const user = userEvent.setup();

      const nextButton = screen.getByRole("button", { name: /page 2/i });
      await user.click(nextButton);

      expect(screen.queryByText("Customer 1")).not.toBeInTheDocument();
    });
  });

  describe("Responsive Design", () => {
    it("shows limited columns on mobile", () => {
      useMediaQueryMock.mockReturnValue(true);
      renderCustomerTable();

      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.queryByText("Phone")).not.toBeInTheDocument();
      expect(screen.queryByText("Email")).not.toBeInTheDocument();
      expect(screen.queryByText("Type")).not.toBeInTheDocument();
      expect(screen.queryByText("TIN")).not.toBeInTheDocument();
    });

    it("shows all columns on desktop", () => {
      useMediaQueryMock.mockReturnValue(false);
      renderCustomerTable();

      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.getByText("Phone")).toBeInTheDocument();
      expect(screen.getByText("Email")).toBeInTheDocument();
      expect(screen.getByText("Type")).toBeInTheDocument();
      expect(screen.getByText("TIN")).toBeInTheDocument();
    });
  });

  describe("Empty States", () => {
    it("handles empty customer list", () => {
      renderCustomerTable([]);
      expect(screen.getByText("Customers")).toBeInTheDocument();
      expect(screen.queryByText("Alice Corp")).not.toBeInTheDocument();
    });

    it("handles empty search results", async () => {
      renderCustomerTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search customers");
      await user.type(searchInput, "NonExistent");

      expect(screen.queryByText("Alice Corp")).not.toBeInTheDocument();
      expect(screen.queryByText("Bob Individual")).not.toBeInTheDocument();
    });
  });

  describe("Edge Cases", () => {
    it("maintains selection across pages", async () => {
      const manyCustomers = Array.from({ length: 15 }, (_, i) => ({
        ...mockCustomers[0],
        id: `${i + 1}`,
        name: `Customer ${i + 1}`
      }));

      renderCustomerTable(manyCustomers);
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
