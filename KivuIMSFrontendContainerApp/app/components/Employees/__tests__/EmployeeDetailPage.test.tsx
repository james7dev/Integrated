// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  KivuI18nContext: jest.requireActual("react").createContext({
    language: "en",
    defaultLang: "en"
  }),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import EmployeeDetailPage from "../EmployeeDetailPage";
import employeeReducer from "../../../store/slices/employeeSlice";
import { Employee } from "../types/employees";
import { UserRole, AccountStatus } from "../../Profile/enums/profileEnums";

// Mock useParams
const mockEmployeeId = "emp-123";
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useParams: () => ({ employeeId: mockEmployeeId })
}));

// Properly typed modal mocks
interface UpdateEmployeeModalProps {
  open: boolean;
  employee: Employee;
}
const UpdateEmployeeModalMock: React.FC<UpdateEmployeeModalProps> = ({
  open
}) => {
  if (!open) return null;
  return <div>Update Employee</div>;
};
UpdateEmployeeModalMock.displayName = "UpdateEmployeeModal";

interface DeleteEmployeeModalProps {
  open: boolean;
  employee: Employee;
}
const DeleteEmployeeModalMock: React.FC<DeleteEmployeeModalProps> = ({
  open,
  employee
}) => {
  if (!open) return null;
  return <div>Delete Employee Modal for {employee.firstName}</div>;
};
DeleteEmployeeModalMock.displayName = "DeleteEmployeeModal";

// Use factory function in jest.mock to avoid TDZ
jest.mock("../EditEmployeeModal", () => ({
  __esModule: true,
  default: (props: UpdateEmployeeModalProps) => (
    <UpdateEmployeeModalMock {...props} />
  )
}));

jest.mock("../DeleteEmployeeModal", () => ({
  __esModule: true,
  default: (props: DeleteEmployeeModalProps) => (
    <DeleteEmployeeModalMock {...props} />
  )
}));

// Mock hooks
const mockGetEmployeeDetail = jest.fn();
let mockIsPending = false;

jest.mock("../../../hooks/api/useEmployee", () => ({
  useGetEmployeeDetail: () => ({
    mutateAsync: mockGetEmployeeDetail,
    get isPending() {
      return mockIsPending;
    }
  })
}));

// Mock employee data
const mockEmployee: Employee = {
  id: "emp-123",
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  phone: "+250788123456",
  profileImage: "https://example.com/avatar.jpg",
  role: UserRole.INVENTORY_CLERK,
  accountStatus: AccountStatus.ACTIVE,
  companyId: "company-123",
  storeId: "store-1"
};

// Helper to create store
const makeStore = (employeeDetail: Employee | undefined = mockEmployee) =>
  configureStore({
    reducer: { employees: employeeReducer },
    preloadedState: {
      employees: {
        employeeList: [],
        employeeDetail,
        loading: false,
        error: null
      }
    }
  });

const renderEmployeeDetailPage = (
  employeeDetail: Employee | undefined = mockEmployee
) => {
  const store = makeStore(employeeDetail);
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<EmployeeDetailPage />} />
        </Routes>
      </BrowserRouter>
    </Provider>
  );
};

beforeEach(() => {
  jest.clearAllMocks();
  mockGetEmployeeDetail.mockResolvedValue({
    getUser: { code: "SUCCESS", user: mockEmployee }
  });
  mockIsPending = false;
});

describe("EmployeeDetailPage", () => {
  it("renders employee name in header", () => {
    renderEmployeeDetailPage();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
  });

  it("renders Edit and Delete buttons", () => {
    renderEmployeeDetailPage();
    expect(screen.getByRole("button", { name: /edit/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /delete/i })).toBeInTheDocument();
  });

  it("fetches employee details on mount", async () => {
    renderEmployeeDetailPage();
    await waitFor(() => {
      expect(mockGetEmployeeDetail).toHaveBeenCalledWith({
        userId: mockEmployeeId
      });
    });
  });

  it("shows loading state when fetching employee details", () => {
    mockIsPending = true;
    renderEmployeeDetailPage();
    expect(
      screen.getByText("Fetching employee details...")
    ).toBeInTheDocument();
  });

  it("shows 'Not Uploaded' when profile image is empty", () => {
    const employeeWithoutImage = { ...mockEmployee, profileImage: "" };
    renderEmployeeDetailPage(employeeWithoutImage);
    expect(screen.getByText("Not Uploaded")).toBeInTheDocument();
  });

  it("opens edit modal when Edit button clicked", () => {
    renderEmployeeDetailPage();
    fireEvent.click(screen.getByRole("button", { name: /edit/i }));
    expect(screen.getByText("Update Employee")).toBeInTheDocument();
  });

  it("opens delete modal when Delete button clicked", () => {
    renderEmployeeDetailPage();
    fireEvent.click(screen.getByRole("button", { name: /delete/i }));
    expect(
      screen.getByText(/Delete Employee Modal for John/i)
    ).toBeInTheDocument();
  });

  it("renders all fields including Company ID and Store ID", () => {
    renderEmployeeDetailPage();
    [
      "First Name:",
      "Last Name:",
      "Email:",
      "Phone:",
      "Role:",
      "Company ID:",
      "Store ID:",
      "Account Status:",
      "Profile Image:"
    ].forEach((label) => {
      expect(screen.getByText(label)).toBeInTheDocument();
    });
  });
});
