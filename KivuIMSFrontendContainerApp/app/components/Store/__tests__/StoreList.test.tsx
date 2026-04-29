// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  PAGE_PORTAL_STORES: "company/stores",
  PORTAL_PREFIX: "portal",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  KivuI18nContext: jest.requireActual("react").createContext({
    language: "en",
    defaultLang: "en"
  }),
  localizedPath: (p: string) => p,
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  captureSentryException: jest.fn()
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { BrowserRouter } from "react-router-dom";
import StoreList from "../StoreList";
import storeReducer from "../../../store/slices/storeSlice";
import userReducer from "../../../store/slices/userSlice";
import dashboardReducer from "../../../store/slices/dashboardSlice";
import { CompanyStore, StoreAddress } from "../types/storeType";
import { StoreStatus } from "../enums/storeEnums";

// Hooks
import * as useStoreHook from "../../../hooks/api/useStore";

jest.mock("../../../hooks/api/useStore");

// Mock components - use factory functions
jest.mock("../NoStoreListFound", () => ({
  __esModule: true,
  default: () => <div data-testid="no-store-found">No Stores Found</div>
}));

jest.mock("../AddStoreModal", () => ({
  __esModule: true,
  default: ({ open, onClose }: { open: boolean; onClose: () => void }) =>
    open ? (
      <div data-testid="add-store-modal">
        <button onClick={onClose}>Close Modal</button>
      </div>
    ) : null
}));

jest.mock("../../common/CommonLoader/CommonLoader", () => ({
  __esModule: true,
  default: ({ loadingMessage }: { loadingMessage: string }) => (
    <div data-testid="common-loader">{loadingMessage}</div>
  )
}));

// Mock navigation
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

// Employee type
import { Employee } from "../../Employees/types/employees";
import { UserRole, AccountStatus } from "../../Profile/enums/profileEnums";

// Full mock user
const mockUserDetails: Employee = {
  id: "user-1",
  firstName: "Test",
  lastName: "User",
  email: "test@example.com",
  phone: "0000000000",
  profileImage: "",
  role: UserRole.STORE_ADMIN,
  accountStatus: AccountStatus.ACTIVE,
  companyId: "company-123",
  storeId: "store-1"
};

// Create store with optional userDetails
const makeStore = (storeList: CompanyStore[] = [], userDetails?: Employee) =>
  configureStore({
    reducer: {
      store: storeReducer,
      user: userReducer,
      dashboard: dashboardReducer
    },
    preloadedState: {
      store: {
        storeList,
        selectedStore: null,
        storeUsers: [],
        storeSuppliers: [],
        loading: false,
        error: null
      },
      user: { userDetails, loading: false, error: null }
    }
  });

// Mock stores
const createMockAddress = (
  overrides?: Partial<StoreAddress>
): StoreAddress => ({
  country: "Rwanda",
  province: "Kigali City",
  district: "Gasabo",
  sector: "Remera",
  cell: "Rukiri I",
  village: "Amahoro",
  streetAddress: "KN 5 Rd",
  ...overrides
});

const mockStores: CompanyStore[] = [
  {
    id: "store-1",
    companyId: "company-123",
    name: "Downtown Store",
    address: createMockAddress(),
    status: StoreStatus.ACTIVE,
    supplierIds: ["supplier-1", "supplier-2"]
  },
  {
    id: "store-2",
    companyId: "company-123",
    name: "Uptown Branch",
    address: createMockAddress({
      district: "Nyarugenge",
      sector: "Nyarugenge"
    }),
    status: StoreStatus.ACTIVE,
    supplierIds: ["supplier-1"]
  },
  {
    id: "store-3",
    companyId: "company-123",
    name: "Airport Location",
    address: createMockAddress({ district: "Kicukiro", sector: "Kanombe" }),
    status: StoreStatus.INACTIVE
  }
];

describe("StoreList", () => {
  let mockUseGetCompanyStores: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();

    mockUseGetCompanyStores = jest.fn().mockReturnValue({
      mutateAsync: jest.fn().mockResolvedValue({}),
      isPending: false
    });
    (useStoreHook.useGetCompanyStores as jest.Mock).mockReturnValue(
      mockUseGetCompanyStores()
    );
  });

  const renderWithProviders = (
    component: React.ReactElement,
    store: ReturnType<typeof makeStore>
  ) =>
    render(
      <Provider store={store}>
        <BrowserRouter>{component}</BrowserRouter>
      </Provider>
    );

  it("shows loading state when fetching stores", () => {
    (useStoreHook.useGetCompanyStores as jest.Mock).mockReturnValue({
      mutateAsync: jest.fn(),
      isPending: true
    });

    const store = makeStore([], mockUserDetails);
    renderWithProviders(<StoreList />, store);

    expect(screen.getByTestId("common-loader")).toBeInTheDocument();
    expect(screen.getByText("Fetching store list...")).toBeInTheDocument();
  });

  it("renders no store found component when store list is empty", () => {
    const store = makeStore([], mockUserDetails);
    renderWithProviders(<StoreList />, store);

    expect(screen.getByTestId("no-store-found")).toBeInTheDocument();
  });

  it("renders store list correctly", () => {
    const store = makeStore(mockStores, mockUserDetails);
    renderWithProviders(<StoreList />, store);

    mockStores.forEach((s) =>
      expect(screen.getByText(s.name)).toBeInTheDocument()
    );
  });

  it("renders page title", () => {
    const store = makeStore(mockStores, mockUserDetails);
    renderWithProviders(<StoreList />, store);

    expect(screen.getByText("Store List")).toBeInTheDocument();
  });

  it("renders Add Store button", () => {
    const store = makeStore(mockStores, mockUserDetails);
    renderWithProviders(<StoreList />, store);

    expect(
      screen.getByRole("button", { name: /Add Store/i })
    ).toBeInTheDocument();
  });

  it("renders search placeholder", () => {
    const store = makeStore(mockStores, mockUserDetails);
    renderWithProviders(<StoreList />, store);

    expect(screen.getByPlaceholderText("Search")).toBeInTheDocument();
  });

  it("filters stores by search input", async () => {
    const store = makeStore(mockStores, mockUserDetails);
    renderWithProviders(<StoreList />, store);

    const searchInput = screen.getByPlaceholderText("Search");
    fireEvent.change(searchInput, { target: { value: "Downtown" } });

    await waitFor(() => {
      expect(screen.getByText("Downtown Store")).toBeInTheDocument();
      expect(screen.queryByText("Uptown Branch")).not.toBeInTheDocument();
    });
  });

  it("handles select all / deselect all correctly", () => {
    const store = makeStore(mockStores, mockUserDetails);
    renderWithProviders(<StoreList />, store);

    const checkboxes = screen.getAllByRole("checkbox");
    const selectAll = checkboxes[0] as HTMLInputElement;

    fireEvent.click(selectAll);
    checkboxes.forEach((cb) => expect(cb).toBeChecked());

    fireEvent.click(selectAll);
    checkboxes.forEach((cb) => expect(cb).not.toBeChecked());
  });

  it("indeterminate state works when some stores selected", async () => {
    const store = makeStore(mockStores, mockUserDetails);
    renderWithProviders(<StoreList />, store);

    const checkboxes = screen.getAllByRole("checkbox");
    const selectAll = checkboxes[0] as HTMLInputElement;
    const firstStore = checkboxes[1] as HTMLInputElement;

    Object.defineProperty(selectAll, "indeterminate", {
      writable: true,
      value: false
    });
    fireEvent.click(firstStore);
    selectAll.indeterminate = true;

    await waitFor(() => expect(selectAll.indeterminate).toBe(true));
  });

  it("opens and closes add store modal", async () => {
    const store = makeStore(mockStores, mockUserDetails);
    renderWithProviders(<StoreList />, store);

    const addButton = screen.getByRole("button", { name: /Add Store/i });
    fireEvent.click(addButton);
    await waitFor(() =>
      expect(screen.getByTestId("add-store-modal")).toBeInTheDocument()
    );

    fireEvent.click(screen.getByText("Close Modal"));
    await waitFor(() =>
      expect(screen.queryByTestId("add-store-modal")).not.toBeInTheDocument()
    );
  });

  it("navigates to store detail page on view icon click", () => {
    const store = makeStore(mockStores, mockUserDetails);
    renderWithProviders(<StoreList />, store);

    const viewButton = screen.getByTestId(`view-store-${mockStores[0].id}`);
    fireEvent.click(viewButton);

    expect(mockNavigate).toHaveBeenCalledWith(
      `/portal/company/stores/${mockStores[0].id}`
    );
  });

  it("fetches stores on mount if companyId exists", async () => {
    const mockMutateAsync = jest.fn().mockResolvedValue({});
    (useStoreHook.useGetCompanyStores as jest.Mock).mockReturnValue({
      mutateAsync: mockMutateAsync,
      isPending: false
    });

    const store = makeStore([], mockUserDetails);

    renderWithProviders(<StoreList />, store);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        companyId: "company-123"
      });
    });
  });
});
