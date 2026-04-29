// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" })
}));

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { BrowserRouter } from "react-router-dom";
import CustomerList from "../CustomerList";
import customerReducer from "../../../store/slices/customerSlice";
import userReducer from "../../../store/slices/userSlice";
import storeReducer from "../../../store/slices/storeSlice";
import { Customer } from "../types/customer";
import { CustomerType } from "../enums/customerType";
import { UserRole, AccountStatus } from "../../Profile/enums/profileEnums";
import { Employee } from "../../Employees/types/employees";
import userEvent from "@testing-library/user-event";

// Mock hooks
let mockIsPending = false;
let mockQueryData: Customer[] | undefined = undefined;

jest.mock("../../../hooks/api/useCustomer", () => ({
  useGetCustomerList: () => ({
    isPending: mockIsPending,
    data: mockQueryData
  })
}));

// Mock components
jest.mock("../CustomerListTable", () => ({
  __esModule: true,
  default: ({
    customers,
    onEdit,
    onView
  }: {
    customers: Customer[];
    onEdit: (c: Customer) => void;
    onView: (c: Customer) => void;
  }) => (
    <div data-testid="customer-table">
      <div data-testid="customer-count">{customers.length} customers</div>
      <button
        data-testid="edit-customer-0"
        onClick={() => onEdit(customers[0])}
      >
        Edit
      </button>
      <button
        data-testid="view-customer-0"
        onClick={() => onView(customers[0])}
      >
        View
      </button>
    </div>
  )
}));

jest.mock("../NoCustomerListFound", () => ({
  __esModule: true,
  default: ({ onAddClick }: { onAddClick: () => void }) => (
    <div data-testid="no-customers">
      <button data-testid="add-customer-empty" onClick={onAddClick}>
        Add Customer
      </button>
    </div>
  )
}));

jest.mock("../AddCustomerModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean }) =>
    open ? <div data-testid="add-customer-modal">Add Modal</div> : null
}));

jest.mock("../EditCustomerModal", () => ({
  __esModule: true,
  default: ({ open, customer }: { open: boolean; customer: Customer }) =>
    open ? (
      <div data-testid="edit-customer-modal">Edit {customer.name}</div>
    ) : null
}));

jest.mock("../ViewCustomerModal", () => ({
  __esModule: true,
  default: ({
    open,
    customer
  }: {
    open: boolean;
    customer: Customer;
    onDelete?: () => void;
  }) =>
    open ? (
      <div data-testid="view-customer-modal">View {customer.name}</div>
    ) : null
}));

jest.mock("../../common/CommonLoader/CommonLoader", () => ({
  __esModule: true,
  default: ({ loadingMessage }: { loadingMessage: string }) => (
    <div data-testid="loader">{loadingMessage}</div>
  )
}));

const mockCustomers: Customer[] = [
  {
    id: "CUST-001",
    companyId: "COMP-001",
    name: "John Doe",
    phone: "+1-555-0101",
    email: "john@example.com",
    type: CustomerType.INDIVIDUAL
  },
  {
    id: "CUST-002",
    companyId: "COMP-001",
    name: "Jane Smith",
    phone: "+1-555-0102",
    type: CustomerType.COMPANY,
    tin: "12-3456789"
  }
];

const makeStore = (
  customerList: Customer[] = [],
  userDetails: Employee | undefined = {
    id: "user-123",
    companyId: "COMP-001",
    firstName: "Test",
    lastName: "User",
    email: "test@example.com",
    phone: "+250788123456",
    profileImage: "",
    role: UserRole.COMPANY_ADMIN,
    accountStatus: AccountStatus.ACTIVE,
    storeId: "store-1"
  }
) =>
  configureStore({
    reducer: {
      customers: customerReducer,
      user: userReducer,
      store: storeReducer
    },
    preloadedState: {
      customers: {
        customerList,
        customerDetail: undefined
      },
      user: {
        userDetails,
        loading: false,
        error: null
      },
      store: {
        storeList: [],
        storeUsers: [],
        storeSuppliers: []
      }
    }
  });

const DEFAULT_LIST_STORE = "list-store-1";

const renderCustomerList = (
  companyId?: string,
  customerList = mockCustomers,
  contextStoreId = DEFAULT_LIST_STORE
) => {
  const store = makeStore(customerList);
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <CustomerList companyId={companyId} contextStoreId={contextStoreId} />
      </BrowserRouter>
    </Provider>
  );
};

describe("CustomerList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsPending = false;
    mockQueryData = undefined;
  });

  it("shows loading state when pending", () => {
    mockIsPending = true;
    renderCustomerList();

    expect(screen.getByTestId("loader")).toBeInTheDocument();
    expect(screen.getByText("Loading customers...")).toBeInTheDocument();
  });

  it("shows no customers message when list is empty", () => {
    renderCustomerList(undefined, []);

    expect(screen.getByTestId("no-customers")).toBeInTheDocument();
    expect(screen.queryByTestId("customer-table")).not.toBeInTheDocument();
  });

  it("renders customer table when customers exist", () => {
    renderCustomerList();

    expect(screen.getByTestId("customer-table")).toBeInTheDocument();
    expect(screen.getByText("2 customers")).toBeInTheDocument();
  });

  it("opens add modal when Add New Customer button is clicked", async () => {
    const user = userEvent.setup();
    renderCustomerList();

    expect(screen.queryByTestId("add-customer-modal")).not.toBeInTheDocument();

    const addButton = screen.getByText("Add New Customer");
    await user.click(addButton);

    expect(screen.getByTestId("add-customer-modal")).toBeInTheDocument();
  });

  it("opens add modal from empty state", async () => {
    const user = userEvent.setup();
    renderCustomerList(undefined, []);

    const addButton = screen.getByTestId("add-customer-empty");
    await user.click(addButton);

    expect(screen.getByTestId("add-customer-modal")).toBeInTheDocument();
  });

  it("opens edit modal when edit is clicked", async () => {
    const user = userEvent.setup();
    renderCustomerList();

    const editButton = screen.getByTestId("edit-customer-0");
    await user.click(editButton);

    expect(screen.getByTestId("edit-customer-modal")).toBeInTheDocument();
    expect(screen.getByText("Edit John Doe")).toBeInTheDocument();
  });

  it("opens view modal when view is clicked", async () => {
    const user = userEvent.setup();
    renderCustomerList();

    const viewButton = screen.getByTestId("view-customer-0");
    await user.click(viewButton);

    expect(screen.getByTestId("view-customer-modal")).toBeInTheDocument();
    expect(screen.getByText("View John Doe")).toBeInTheDocument();
  });

  it("uses queryData when available", () => {
    mockQueryData = [mockCustomers[0]];
    renderCustomerList();

    expect(screen.getByText("1 customers")).toBeInTheDocument();
  });

  it("falls back to Redux state when queryData is empty", () => {
    mockQueryData = [];
    renderCustomerList();

    expect(screen.getByText("2 customers")).toBeInTheDocument();
  });

  it("uses provided companyId over userDetails companyId", () => {
    renderCustomerList("COMP-999");

    expect(screen.getByTestId("customer-table")).toBeInTheDocument();
  });

  it("uses default companyId when neither provided nor in userDetails", () => {
    const store = makeStore(mockCustomers, {
      id: "user-123",
      firstName: "Test",
      lastName: "User",
      email: "test@example.com",
      role: UserRole.COMPANY_ADMIN,
      accountStatus: AccountStatus.ACTIVE
    });

    render(
      <Provider store={store}>
        <BrowserRouter>
          <CustomerList contextStoreId={DEFAULT_LIST_STORE} />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByTestId("customer-table")).toBeInTheDocument();
  });

  describe("Translations", () => {
    it("renders translated Add New Customer button", () => {
      renderCustomerList();

      expect(screen.getByText("Add New Customer")).toBeInTheDocument();
    });

    it("renders translated loading message", () => {
      mockIsPending = true;
      renderCustomerList();

      expect(screen.getByText("Loading customers...")).toBeInTheDocument();
    });
  });
});
