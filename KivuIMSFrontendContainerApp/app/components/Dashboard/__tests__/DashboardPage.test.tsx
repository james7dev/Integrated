// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  COUNTRY_CODE: {
    RWANDA: "RW"
  },
  CountryFullName: {
    RW: "Rwanda"
  },
  BusinessType: {
    RETAIL: "RETAIL",
    EDUCATION: "EDUCATION",
    HEALTHCARE: "HEALTHCARE",
    MANUFACTURING: "MANUFACTURING",
    NONPROFIT: "NONPROFIT",
    SERVICES: "SERVICES"
  },
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
}));

import React from "react";
import { configureStore } from "@reduxjs/toolkit";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import DashboardPage from "../DashboardPage";
import { useDashboardData } from "../../../hooks/api/useDashboardData";
import { store } from "../../../store/store";
import userSlice from "../../../store/slices/userSlice";
import registrationSlice from "../../../store/slices/registrationSlice";
import profileSlice from "../../../store/slices/profileSlice";
import dashboardSlice from "../../../store/slices/dashboardSlice";
import employeeSlice from "../../../store/slices/employeeSlice";
import storeSlice from "../../../store/slices/storeSlice";
import customerSlice from "../../../store/slices/customerSlice";
import supplierSlice from "../../../store/slices/supplierSlice";
import companySlice from "../../../store/slices/companySlice";
import { UserRole } from "../../Profile/enums/profileEnums";
import { AccountStatus } from "../../Profile/enums/profileEnums";
import { initialDashboardState } from "../../../store/slices/dashboardSlice";

// 🧩 Mock the API hook
jest.mock("../../../hooks/api/useDashboardData", () => ({
  useDashboardData: jest.fn()
}));

jest.mock("../../../hooks/api/useStore", () => ({
  useGetCompanyStores: () => ({
    mutateAsync: jest.fn().mockResolvedValue(undefined)
  })
}));

function createTestStore(dashboardStoreId: string | null) {
  return configureStore({
    reducer: {
      user: userSlice,
      registration: registrationSlice,
      profile: profileSlice,
      dashboard: dashboardSlice,
      employees: employeeSlice,
      store: storeSlice,
      customers: customerSlice,
      suppliers: supplierSlice,
      company: companySlice
    },
    preloadedState: {
      user: {
        userDetails: {
          id: "u1",
          firstName: "Admin",
          lastName: "User",
          email: "a@example.com",
          phone: "",
          profileImage: "",
          role: UserRole.COMPANY_ADMIN,
          accountStatus: AccountStatus.ACTIVE,
          companyId: "c1",
          storeId: ""
        }
      },
      dashboard: {
        ...initialDashboardState,
        dashboardStoreId
      }
    }
  });
}

describe("DashboardPage (Real Render)", () => {
  const mockDashboardData = {
    kpis: [
      {
        id: "1",
        title: "Net Revenue",
        value: "$152K",
        trend: 12.4,
        positive: true
      },
      {
        id: "2",
        title: "Gross Profit",
        value: "$65K",
        trend: 4.6,
        positive: true
      },
      {
        id: "3",
        title: "Transactions",
        value: "1,247",
        trend: -1.2,
        positive: false
      }
    ],
    subscriptionKpis: [],
    storeKpis: [],
    supplierKpis: [],
    customerKpis: [],
    employeeKpis: [],
    productKpis: [],
    categoryKpis: [],
    movement: [
      { label: "Created", value: 0 },
      { label: "In Stock", value: 10 },
      { label: "Reserved", value: 2 },
      { label: "Sold", value: 1 },
      { label: "Damaged", value: 0 },
      { label: "Expired", value: 0 },
      { label: "Lost", value: 0 },
      { label: "Consumed", value: 0 },
      { label: "Deleted", value: 0 }
    ],
    categories: [
      { label: "Electronics", value: 40 },
      { label: "Clothing", value: 25 }
    ],
    employeesByStatus: [],
    employeesByRole: [],
    storesByStatus: [],
    suppliersByStatus: [],
    customersByType: [],
    productsByStatus: [],
    categoriesByStatus: []
  };

  beforeEach(() => {
    (useDashboardData as jest.Mock).mockReturnValue({
      data: mockDashboardData,
      isLoading: false,
      error: null
    });
  });

  it("renders dashboard with real components", async () => {
    const theme = createTheme();

    render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <DashboardPage />
        </ThemeProvider>
      </Provider>
    );

    // ✅ Assert key KPI titles are rendered
    expect(await screen.findByText("Net Revenue")).toBeInTheDocument();
    expect(await screen.findByText("Gross Profit")).toBeInTheDocument();
    expect(await screen.findByText("Transactions")).toBeInTheDocument();
  });

  it("hides Stores accordion when company admin has a store selected; suppliers and customers stay visible", async () => {
    const theme = createTheme();
    const testStore = createTestStore("store-abc");

    render(
      <Provider store={testStore}>
        <ThemeProvider theme={theme}>
          <DashboardPage />
        </ThemeProvider>
      </Provider>
    );

    await screen.findByRole("button", { name: /^Suppliers$/ });
    expect(
      screen.queryByRole("button", { name: /^Stores$/ })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^Suppliers$/ })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^Customers$/ })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^Employees$/ })
    ).toBeInTheDocument();
  });
});
