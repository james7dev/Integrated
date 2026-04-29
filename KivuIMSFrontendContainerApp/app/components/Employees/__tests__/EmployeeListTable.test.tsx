import React from "react";
import { render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BrowserRouter } from "react-router-dom";
import userEvent from "@testing-library/user-event";
import EmployeeTable from "../EmployeeListTable";
import { Employee } from "../types/employees";
import { UserRole, AccountStatus } from "../../Profile/enums/profileEnums";

// ----------------------
// Mock Modules
// ----------------------

// Mock @kivunova/kivufrontendcommon — single consolidated block
jest.mock("@kivunova/kivufrontendcommon", () => ({
  PAGE_PORTAL_PEOPLE_EMPLOYEES: "people/employees",
  PORTAL_PREFIX: "portal",
  stringFormatter: (str: string) => str.replace(/_/g, " ").toLowerCase(),
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  localizedPath: (path: string) => path,
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" })
}));

// Mock navigation
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

// Mock Material-UI useMediaQuery
import * as muiUseMediaQuery from "@mui/material/useMediaQuery";
const useMediaQueryMock = jest.spyOn(muiUseMediaQuery, "default");

// ----------------------
// Mock Data
// ----------------------
const mockEmployees: Employee[] = [
  {
    id: "emp-1",
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    phone: "+250788123456",
    profileImage: "https://example.com/john.jpg",
    role: UserRole.INVENTORY_CLERK,
    accountStatus: AccountStatus.ACTIVE,
    companyId: "company-123",
    storeId: "store-1"
  },
  {
    id: "emp-2",
    firstName: "Jane",
    lastName: "Smith",
    email: "jane.smith@example.com",
    phone: "+250788654321",
    profileImage: "https://example.com/jane.jpg",
    role: UserRole.STORE_ADMIN,
    accountStatus: AccountStatus.ACTIVE,
    companyId: "company-123",
    storeId: "store-1"
  },
  {
    id: "emp-3",
    firstName: "Alice",
    lastName: "Johnson",
    email: "alice.johnson@example.com",
    phone: "+250788111222",
    profileImage: "",
    role: UserRole.INVENTORY_CLERK,
    accountStatus: AccountStatus.ACTIVE,
    companyId: "company-123",
    storeId: "store-2"
  },
  {
    id: "emp-4",
    firstName: "Bob",
    lastName: "Williams",
    email: "bob.williams@example.com",
    phone: "+250788333444",
    profileImage: "https://example.com/bob.jpg",
    role: UserRole.COMPANY_ADMIN,
    accountStatus: AccountStatus.ACTIVE,
    companyId: "company-123",
    storeId: "store-1"
  }
];

// Generate more employees for pagination testing
const generateMockEmployees = (count: number): Employee[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `emp-${i + 1}`,
    firstName: `FirstName${i + 1}`,
    lastName: `LastName${i + 1}`,
    email: `employee${i + 1}@example.com`,
    phone: `+25078812345${i}`,
    profileImage: `https://example.com/employee${i + 1}.jpg`,
    role: UserRole.INVENTORY_CLERK,
    accountStatus: AccountStatus.ACTIVE,
    companyId: "company-123",
    storeId: "store-1"
  }));
};

// ----------------------
// Render Helper
// ----------------------
const renderEmployeeTable = (
  employees = mockEmployees,
  title?: string,
  showPhoneColumn?: boolean
) => {
  return render(
    <BrowserRouter>
      <EmployeeTable
        employees={employees}
        title={title}
        showPhoneColumn={showPhoneColumn}
      />
    </BrowserRouter>
  );
};

// ----------------------
// Tests
// ----------------------
describe("EmployeeTable", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useMediaQueryMock.mockReturnValue(false); // desktop view by default
  });

  describe("Basic Rendering", () => {
    it("renders with default title", () => {
      renderEmployeeTable();
      expect(screen.getByText("Employees")).toBeInTheDocument();
    });

    it("renders with custom title", () => {
      renderEmployeeTable(mockEmployees, "Company Staff");
      expect(screen.getByText("Company Staff")).toBeInTheDocument();
    });

    it("renders search input", () => {
      renderEmployeeTable();
      expect(
        screen.getByPlaceholderText("Search employees")
      ).toBeInTheDocument();
    });

    it("renders all employees in the list", () => {
      renderEmployeeTable();
      expect(screen.getByText("John")).toBeInTheDocument();
      expect(screen.getByText("Jane")).toBeInTheDocument();
      expect(screen.getByText("Alice")).toBeInTheDocument();
      expect(screen.getByText("Bob")).toBeInTheDocument();
    });
  });

  describe("Desktop View", () => {
    it("shows all columns including phone when showPhoneColumn is true", () => {
      useMediaQueryMock.mockReturnValue(false);
      renderEmployeeTable(mockEmployees, "Employees", true);

      expect(screen.getByText("First Name")).toBeInTheDocument();
      expect(screen.getByText("Last Name")).toBeInTheDocument();
      expect(screen.getByText("Email")).toBeInTheDocument();
      expect(screen.getByText("Phone")).toBeInTheDocument();
      expect(screen.getByText("Role")).toBeInTheDocument();
    });

    it("hides phone column when showPhoneColumn is false", () => {
      useMediaQueryMock.mockReturnValue(false);
      renderEmployeeTable(mockEmployees, "Employees", false);

      expect(screen.getByText("First Name")).toBeInTheDocument();
      expect(screen.getByText("Last Name")).toBeInTheDocument();
      expect(screen.getByText("Email")).toBeInTheDocument();
      expect(screen.queryByText("Phone")).not.toBeInTheDocument();
      expect(screen.getByText("Role")).toBeInTheDocument();
    });

    it("displays employee data in separate columns", () => {
      useMediaQueryMock.mockReturnValue(false);
      renderEmployeeTable();

      expect(screen.getByText("Doe")).toBeInTheDocument();
      expect(screen.getByText("john.doe@example.com")).toBeInTheDocument();
      expect(screen.getByText("+250788123456")).toBeInTheDocument();
    });

    it("displays formatted role names", () => {
      useMediaQueryMock.mockReturnValue(false);
      renderEmployeeTable();

      // stringFormatter converts INVENTORY_CLERK to "inventory clerk"
      const roles = screen.getAllByText("inventory clerk");
      expect(roles.length).toBeGreaterThan(0);
    });

    it("displays avatars in desktop view", () => {
      useMediaQueryMock.mockReturnValue(false);
      renderEmployeeTable();

      const avatars = screen.getAllByRole("img");
      expect(avatars.length).toBeGreaterThan(0);
    });
  });

  describe("Mobile View", () => {
    it("shows condensed Name column only", () => {
      useMediaQueryMock.mockReturnValue(true);
      renderEmployeeTable();

      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.queryByText("First Name")).not.toBeInTheDocument();
      expect(screen.queryByText("Last Name")).not.toBeInTheDocument();
      expect(screen.queryByText("Email")).not.toBeInTheDocument();
      expect(screen.queryByText("Phone")).not.toBeInTheDocument();
      expect(screen.queryByText("Role")).not.toBeInTheDocument();
    });

    it("displays full name in single column", () => {
      useMediaQueryMock.mockReturnValue(true);
      renderEmployeeTable();

      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("Jane Smith")).toBeInTheDocument();
      expect(screen.getByText("Alice Johnson")).toBeInTheDocument();
    });

    it("does not display avatars in mobile view", () => {
      useMediaQueryMock.mockReturnValue(true);
      renderEmployeeTable();

      const avatars = screen.queryAllByRole("img");
      expect(avatars.length).toBe(0);
    });
  });

  describe("Search Functionality", () => {
    it("filters employees by first name", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search employees");
      await user.type(searchInput, "John");

      expect(screen.getByText("John")).toBeInTheDocument();
      expect(screen.queryByText("Jane")).not.toBeInTheDocument();
      // Alice Johnson contains "john" in last name, so it will be included
      expect(screen.getByText("Alice")).toBeInTheDocument();
    });

    it("filters employees by last name", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search employees");
      await user.type(searchInput, "Smith");

      expect(screen.getByText("Jane")).toBeInTheDocument();
      expect(screen.queryByText("John")).not.toBeInTheDocument();
    });

    it("filters employees by email", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search employees");
      await user.type(searchInput, "alice.johnson");

      expect(screen.getByText("Alice")).toBeInTheDocument();
      expect(screen.queryByText("John")).not.toBeInTheDocument();
      expect(screen.queryByText("Jane")).not.toBeInTheDocument();
    });

    it("is case insensitive", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search employees");
      await user.type(searchInput, "JOHN");

      expect(screen.getByText("John")).toBeInTheDocument();
    });

    it("shows all employees when search is cleared", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search employees");
      await user.type(searchInput, "Jane");
      expect(screen.queryByText("Alice")).not.toBeInTheDocument();

      await user.clear(searchInput);
      expect(screen.getByText("Jane")).toBeInTheDocument();
      expect(screen.getByText("Alice")).toBeInTheDocument();
    });

    it("shows no results when search matches nothing", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const searchInput = screen.getByPlaceholderText("Search employees");
      await user.type(searchInput, "NonExistentName");

      expect(screen.queryByText("John")).not.toBeInTheDocument();
      expect(screen.queryByText("Jane")).not.toBeInTheDocument();
      expect(screen.queryByText("Alice")).not.toBeInTheDocument();
    });
  });

  describe("Sorting", () => {
    it("sorts by first name ascending by default", () => {
      renderEmployeeTable();

      const rows = screen.getAllByRole("row");
      const firstDataRow = rows[1]; // Skip header row
      expect(within(firstDataRow).getByText("Alice")).toBeInTheDocument();
    });

    it("toggles sort order when clicking column header", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const firstNameHeader = screen.getByText("First Name");

      // Initial order (ascending) - Alice should be first
      let rows = screen.getAllByRole("row");
      expect(within(rows[1]).getByText("Alice")).toBeInTheDocument();

      // Click to sort descending
      await user.click(firstNameHeader);
      rows = screen.getAllByRole("row");
      expect(within(rows[1]).getByText("John")).toBeInTheDocument();
    });

    it("sorts by last name when column header is clicked", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const lastNameHeader = screen.getByText("Last Name");
      await user.click(lastNameHeader);

      const rows = screen.getAllByRole("row");
      expect(within(rows[1]).getByText("Doe")).toBeInTheDocument();
    });

    it("sorts by email when column header is clicked", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const emailHeader = screen.getByText("Email");
      await user.click(emailHeader);

      const rows = screen.getAllByRole("row");
      expect(
        within(rows[1]).getByText("alice.johnson@example.com")
      ).toBeInTheDocument();
    });
  });

  describe("Selection", () => {
    it("selects individual employee when checkbox is clicked", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      const firstEmployeeCheckbox = checkboxes[1]; // Skip "select all" checkbox

      await user.click(firstEmployeeCheckbox);
      expect(firstEmployeeCheckbox).toBeChecked();
    });

    it("deselects employee when checkbox is clicked again", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      const firstEmployeeCheckbox = checkboxes[1];

      await user.click(firstEmployeeCheckbox);
      expect(firstEmployeeCheckbox).toBeChecked();

      await user.click(firstEmployeeCheckbox);
      expect(firstEmployeeCheckbox).not.toBeChecked();
    });

    it("selects all employees when select all checkbox is clicked", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      const selectAllCheckbox = checkboxes[0];

      await user.click(selectAllCheckbox);

      // All employee checkboxes should be checked
      checkboxes.slice(1).forEach((checkbox) => {
        expect(checkbox).toBeChecked();
      });
    });

    it("deselects all employees when select all checkbox is clicked again", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      const selectAllCheckbox = checkboxes[0];

      await user.click(selectAllCheckbox);
      await user.click(selectAllCheckbox);

      checkboxes.slice(1).forEach((checkbox) => {
        expect(checkbox).not.toBeChecked();
      });
    });

    it("shows indeterminate state when some employees are selected", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      const checkboxes = screen.getAllByRole("checkbox");
      const selectAllCheckbox = checkboxes[0];
      const firstEmployeeCheckbox = checkboxes[1];

      await user.click(firstEmployeeCheckbox);

      // Check the data-indeterminate attribute instead of the property
      expect(selectAllCheckbox).toHaveAttribute("data-indeterminate", "true");
    });
  });

  describe("Pagination", () => {
    it("displays 10 items per page by default", () => {
      const manyEmployees = generateMockEmployees(25);
      renderEmployeeTable(manyEmployees);

      // 10 employee rows + 1 header row = 11 rows
      const rows = screen.getAllByRole("row");
      expect(rows.length).toBe(11);
    });

    it("shows pagination controls when there are more than 10 employees", () => {
      const manyEmployees = generateMockEmployees(25);
      renderEmployeeTable(manyEmployees);

      const pagination = screen.getByRole("navigation");
      expect(pagination).toBeInTheDocument();
    });

    it("calculates correct number of pages", () => {
      const manyEmployees = generateMockEmployees(25);
      renderEmployeeTable(manyEmployees);

      // 25 employees / 10 per page = 3 pages
      expect(screen.getByText("3")).toBeInTheDocument();
    });

    it("navigates to next page when page button is clicked", async () => {
      const manyEmployees = generateMockEmployees(25);
      renderEmployeeTable(manyEmployees);
      const user = userEvent.setup();

      const page2Button = screen.getByRole("button", { name: "Go to page 2" });
      await user.click(page2Button);

      expect(screen.getByText("FirstName19")).toBeInTheDocument();
      expect(screen.getByText("FirstName2")).toBeInTheDocument();
      expect(screen.queryByText("FirstName1")).not.toBeInTheDocument();
    });

    it("shows correct employees on last page", async () => {
      const manyEmployees = generateMockEmployees(25);
      renderEmployeeTable(manyEmployees);
      const user = userEvent.setup();

      const page3Button = screen.getByRole("button", { name: "Go to page 3" });
      await user.click(page3Button);

      expect(screen.getByText("FirstName5")).toBeInTheDocument();
      expect(screen.getByText("FirstName9")).toBeInTheDocument();

      // Should have 5 employee rows + 1 header row = 6 rows
      const rows = screen.getAllByRole("row");
      expect(rows.length).toBe(6);
    });
  });

  describe("Navigation", () => {
    it("navigates to employee detail when view icon is clicked", async () => {
      renderEmployeeTable();
      const user = userEvent.setup();

      // MUI sets data-testid on SVG icons matching the component name
      const viewIcons = screen.getAllByTestId("VisibilityOutlinedIcon");
      expect(viewIcons.length).toBeGreaterThan(0);

      await user.click(viewIcons[0]);

      expect(mockNavigate).toHaveBeenCalledWith(
        expect.stringMatching(/\/portal\/people\/employees\/emp-/)
      );
    });
  });

  describe("Edge Cases", () => {
    it("handles employees with missing optional fields", () => {
      const employeesWithMissingData: Employee[] = [
        {
          id: "emp-1",
          firstName: "John",
          lastName: "Doe",
          email: "john@example.com",
          phone: "",
          profileImage: "",
          role: UserRole.INVENTORY_CLERK,
          accountStatus: AccountStatus.ACTIVE,
          companyId: "company-123",
          storeId: "store-1"
        }
      ];

      renderEmployeeTable(employeesWithMissingData);

      expect(screen.getByText("John")).toBeInTheDocument();
      expect(screen.getAllByText("N/A").length).toBeGreaterThan(0);
    });

    it("handles empty employee list", () => {
      renderEmployeeTable([]);

      expect(screen.getByText("Employees")).toBeInTheDocument();
      expect(
        screen.getByPlaceholderText("Search employees")
      ).toBeInTheDocument();

      // Should only have header row
      const rows = screen.getAllByRole("row");
      expect(rows.length).toBe(1);
    });

    it("handles search when on page 2", async () => {
      const manyEmployees = generateMockEmployees(25);
      renderEmployeeTable(manyEmployees);
      const user = userEvent.setup();

      // Go to page 2
      const page2Button = screen.getByRole("button", { name: "Go to page 2" });
      await user.click(page2Button);

      expect(screen.queryByText("FirstName1")).not.toBeInTheDocument();

      const searchInput = screen.getByPlaceholderText("Search employees");
      await user.type(searchInput, "FirstName15");

      const page1Button = screen.getByRole("button", { name: "Go to page 1" });
      await user.click(page1Button);

      expect(screen.getByText("FirstName15")).toBeInTheDocument();
      expect(screen.queryByText("FirstName1")).not.toBeInTheDocument();
      expect(screen.queryByText("FirstName25")).not.toBeInTheDocument();
    });

    it("maintains selection state across pagination", async () => {
      const manyEmployees = generateMockEmployees(25);
      renderEmployeeTable(manyEmployees);
      const user = userEvent.setup();

      // Select first employee on page 1
      const checkboxes = screen.getAllByRole("checkbox");
      const firstEmployeeCheckbox = checkboxes[1];
      await user.click(firstEmployeeCheckbox);

      expect(firstEmployeeCheckbox).toBeChecked();

      const page2Button = screen.getByRole("button", { name: "Go to page 2" });
      await user.click(page2Button);

      await screen.findByText("FirstName19");

      const page1Button = screen.getByRole("button", { name: "Go to page 1" });
      await user.click(page1Button);

      await screen.findByText("FirstName1");

      const updatedCheckboxes = screen.getAllByRole("checkbox");
      expect(updatedCheckboxes[1]).toBeChecked();
    });
  });
});
