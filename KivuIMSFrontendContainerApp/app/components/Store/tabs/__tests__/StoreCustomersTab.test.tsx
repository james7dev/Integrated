import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { BrowserRouter } from "react-router-dom";
import StoreCustomersTab from "../StoreCustomersTab";
import customerReducer from "../../../../store/slices/customerSlice";
import userReducer from "../../../../store/slices/userSlice";
import { UserRole, AccountStatus } from "../../../Profile/enums/profileEnums";
import { Employee } from "../../../Employees/types/employees";

// Mock CustomerList component
jest.mock("../../../Customers/CustomerList", () => ({
  __esModule: true,
  default: ({
    companyId,
    contextStoreId
  }: {
    companyId?: string;
    contextStoreId?: string;
  }) => (
    <div data-testid="customer-list">
      Customer List {companyId && `(Company: ${companyId})`}{" "}
      {contextStoreId && `(Store: ${contextStoreId})`}
    </div>
  )
}));

const makeStore = (userDetails: Employee | undefined = undefined) =>
  configureStore({
    reducer: {
      customers: customerReducer,
      user: userReducer
    },
    preloadedState: {
      customers: {
        customerList: [],
        customerDetail: undefined
      },
      user: {
        userDetails,
        loading: false,
        error: null
      }
    }
  });

const renderStoreCustomersTab = (
  userDetails: Employee | undefined = undefined
) => {
  const store = makeStore(userDetails);
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <StoreCustomersTab storeId="store-123" />
      </BrowserRouter>
    </Provider>
  );
};

describe("StoreCustomersTab", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders CustomerList component", () => {
    renderStoreCustomersTab();

    expect(screen.getByTestId("customer-list")).toBeInTheDocument();
  });

  it("passes companyId from userDetails to CustomerList", () => {
    const userDetails = {
      id: "user-123",
      companyId: "COMP-001",
      firstName: "Test",
      lastName: "User",
      email: "test@example.com",
      role: UserRole.COMPANY_ADMIN,
      accountStatus: AccountStatus.ACTIVE
    };

    renderStoreCustomersTab(userDetails);

    expect(
      screen.getByText(/Customer List \(Company: COMP-001\)/)
    ).toBeInTheDocument();
    expect(screen.getByText(/\(Store: store-123\)/)).toBeInTheDocument();
  });

  it("handles missing userDetails gracefully", () => {
    renderStoreCustomersTab(undefined);

    expect(screen.getByTestId("customer-list")).toBeInTheDocument();
  });
});
