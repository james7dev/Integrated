/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { BrowserRouter } from "react-router-dom";
import EmployeeList from "../EmployeeList";
import employeeReducer from "../../../store/slices/employeeSlice";
import userReducer from "../../../store/slices/userSlice";
import dashboardReducer from "../../../store/slices/dashboardSlice";
import { Employee } from "../types/employees";
import { UserRole, AccountStatus } from "../../Profile/enums/profileEnums";
import userEvent from "@testing-library/user-event";

// ----------------------
// Mock Modules
// ----------------------

// Mock navigation
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

// Mock Employee API hooks
let mockGetCompanyEmployeeListPending = false;
const mockGetCompanyEmployeeList = jest.fn();

jest.mock("../../../hooks/api/useEmployee", () => ({
  useGetCompanyEmployeeList: () => ({
    mutateAsync: mockGetCompanyEmployeeList,
    get isPending() {
      return mockGetCompanyEmployeeListPending;
    }
  }),
  useCreateEmployee: () => ({
    mutateAsync: jest.fn(),
    isPending: false,
    isError: false,
    error: null
  }),
  useGetCompanyStores: () => ({
    mutateAsync: jest.fn(),
    isPending: false,
    data: { stores: [] }
  }),
  useUploadProfileImage: () => ({
    mutateAsync: jest.fn(),
    isPending: false
  })
}));

// Mock Material-UI useMediaQuery
import * as muiUseMediaQuery from "@mui/material/useMediaQuery";
const useMediaQueryMock = jest.spyOn(muiUseMediaQuery, "default");

// Mock dashboard data
const mockEmployeeKpis = [
  { title: "Total Employees", value: 10, trend: 5 },
  { title: "Active Employees", value: 8, trend: 2 }
];
jest.mock("../../../hooks/api/useDashboardData", () => ({
  useDashboardData: () => ({ employeeKpis: mockEmployeeKpis })
}));

// Mock @kivunova/kivufrontendcommon
jest.mock("@kivunova/kivufrontendcommon", () => ({
  stringFormatter: (str: string) => str.replace(/_/g, " ").toLowerCase(),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" })
}));

// Mock employee components
jest.mock("../NoEmployeeListFound", () => ({
  __esModule: true,
  default: () => <div>No employees found</div>
}));

jest.mock("../AddEmployeeModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean }) =>
    open ? <div data-testid="add-employee-modal">Add Employee Modal</div> : null
}));

jest.mock("../../common/CommonLoader/CommonLoader", () => ({
  __esModule: true,
  default: ({ loadingMessage }: { loadingMessage: string }) => (
    <div data-testid="common-loader">{loadingMessage}</div>
  )
}));

// Mock EmployeeTable component
jest.mock("../EmployeeListTable", () => ({
  __esModule: true,
  default: ({ employees, title, showPhoneColumn }: any) => (
    <div data-testid="employee-table">
      <h2>{title}</h2>
      <div data-testid="employee-count">{employees.length} employees</div>
      <div data-testid="show-phone">{showPhoneColumn ? "yes" : "no"}</div>
    </div>
  )
}));

// Mock DashboardHeader component
jest.mock("../../Dashboard/DashboardHeader", () => ({
  __esModule: true,
  default: ({ showRangeSelectorOnly }: any) => (
    <div data-testid="dashboard-header">
      Dashboard Header
      {showRangeSelectorOnly && (
        <span data-testid="range-only">Range Only</span>
      )}
    </div>
  )
}));

// Mock MetricLedger component
jest.mock("../../common/MetricLedger/MetricLedger", () => ({
  __esModule: true,
  default: ({ kpis, period }: any) => (
    <div data-testid="metric-ledger">
      <div data-testid="kpi-count">{kpis.length} KPIs</div>
      <div data-testid="period">{period}</div>
    </div>
  )
}));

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
  }
];

// ----------------------
// Helper: Redux Store
// ----------------------
const makeStore = (
  employeeList: Employee[] = mockEmployees,
  userDetails: Employee | undefined = {
    id: "user-123",
    firstName: "Test",
    lastName: "User",
    email: "test@example.com",
    phone: "+250788999888",
    profileImage: "",
    role: UserRole.COMPANY_ADMIN,
    accountStatus: AccountStatus.ACTIVE,
    companyId: "company-123",
    storeId: "store-1"
  }
) =>
  configureStore({
    reducer: {
      employees: employeeReducer,
      user: userReducer,
      dashboard: dashboardReducer
    },
    preloadedState: {
      employees: {
        employeeList,
        selectedEmployee: null,
        loading: false,
        error: null
      },
      user: { userDetails, loading: false, error: null },
      dashboard: {
        metricTimeRange: {
          startDate: new Date("2024-01-01"),
          endDate: new Date("2024-01-31")
        },
        dashboardData: null,
        loading: false,
        error: null
      }
    }
  });

// ----------------------
// Render Helper
// ----------------------
const renderEmployeeList = (
  employeeList = mockEmployees,
  userDetails: Employee | undefined = undefined
) => {
  const store = makeStore(employeeList, userDetails);
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <EmployeeList />
      </BrowserRouter>
    </Provider>
  );
};

// ----------------------
// Tests
// ----------------------
describe("EmployeeList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useMediaQueryMock.mockReturnValue(false);
    mockGetCompanyEmployeeList.mockResolvedValue({
      listCompanyUsers: { code: "SUCCESS", users: mockEmployees }
    });
    mockGetCompanyEmployeeListPending = false;
  });

  it("shows loading state while fetching employees", () => {
    mockGetCompanyEmployeeListPending = true;
    renderEmployeeList();

    expect(screen.getByTestId("common-loader")).toBeInTheDocument();
    expect(screen.getByText("Fetching employee list...")).toBeInTheDocument();
  });

  it("shows no employees message when list is empty", () => {
    renderEmployeeList([]);

    expect(screen.getByText("No employees found")).toBeInTheDocument();
    expect(screen.queryByTestId("employee-table")).not.toBeInTheDocument();
  });

  it("renders employee list with all main components", () => {
    renderEmployeeList();

    expect(screen.getByText("Add New Employee")).toBeInTheDocument();
    expect(screen.getByText("Export")).toBeInTheDocument();
    expect(screen.getByTestId("employee-table")).toBeInTheDocument();
    expect(screen.getByText("Company Employees")).toBeInTheDocument();
    expect(screen.getByTestId("employee-count")).toHaveTextContent(
      "3 employees"
    );
    expect(screen.getByTestId("show-phone")).toHaveTextContent("yes");
  });

  it("opens add employee modal when button is clicked", async () => {
    renderEmployeeList();
    const user = userEvent.setup();

    expect(screen.queryByTestId("add-employee-modal")).not.toBeInTheDocument();

    const addButton = screen.getByText("Add New Employee");
    await user.click(addButton);

    expect(screen.getByTestId("add-employee-modal")).toBeInTheDocument();
  });

  it("renders metrics section on desktop view", () => {
    useMediaQueryMock.mockReturnValue(false);
    renderEmployeeList();

    expect(screen.getByTestId("dashboard-header")).toBeInTheDocument();
    expect(screen.getByTestId("range-only")).toBeInTheDocument();
    expect(screen.getByTestId("metric-ledger")).toBeInTheDocument();
    expect(screen.getByTestId("kpi-count")).toHaveTextContent("2 KPIs");
  });

  it("hides metrics section on mobile view", () => {
    useMediaQueryMock.mockReturnValue(true);
    renderEmployeeList();

    expect(screen.queryByTestId("dashboard-header")).not.toBeInTheDocument();
    expect(screen.queryByTestId("metric-ledger")).not.toBeInTheDocument();
  });

  it("fetches employee list on mount when companyId is available", async () => {
    renderEmployeeList();

    await screen.findByTestId("employee-table");

    expect(mockGetCompanyEmployeeList).toHaveBeenCalledWith({
      companyId: "company-123"
    });
  });

  it("does not fetch employee list when companyId is unavailable", () => {
    const userWithoutCompany = {
      id: "user-123",
      firstName: "Test",
      lastName: "User",
      email: "test@example.com",
      phone: "+250788999888",
      profileImage: "",
      role: UserRole.COMPANY_ADMIN,
      accountStatus: AccountStatus.ACTIVE,
      companyId: undefined,
      storeId: "store-1"
    } as any;

    renderEmployeeList([], userWithoutCompany);

    expect(mockGetCompanyEmployeeList).not.toHaveBeenCalled();
  });

  it("handles fetch error gracefully", async () => {
    const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
    mockGetCompanyEmployeeList.mockRejectedValue(new Error("Network error"));

    renderEmployeeList();

    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "Failed to fetch employee list",
      expect.any(Error)
    );

    consoleErrorSpy.mockRestore();
  });

  it("passes correct props to EmployeeTable", () => {
    renderEmployeeList();

    expect(screen.getByTestId("employee-table")).toBeInTheDocument();
    expect(screen.getByText("Company Employees")).toBeInTheDocument();
    expect(screen.getByTestId("show-phone")).toHaveTextContent("yes");
    expect(screen.getByTestId("employee-count")).toHaveTextContent(
      "3 employees"
    );
  });

  it("renders both action buttons with correct styling", () => {
    renderEmployeeList();

    const addButton = screen.getByText("Add New Employee");
    const exportButton = screen.getByText("Export");

    expect(addButton).toBeInTheDocument();
    expect(exportButton).toBeInTheDocument();
    expect(addButton.closest("button")).toHaveClass("MuiButton-contained");
    expect(exportButton.closest("button")).toHaveClass("MuiButton-outlined");
  });
});
