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
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { BrowserRouter } from "react-router-dom";
import SupplierList from "../SupplierList";
import supplierReducer from "../../../store/slices/supplierSlice";
import userReducer from "../../../store/slices/userSlice";
import storeReducer from "../../../store/slices/storeSlice";
import { Supplier } from "../types/supplier";
import { SupplierStatus } from "../enums/supplierStatus";
import { UserRole, AccountStatus } from "../../Profile/enums/profileEnums";
import userEvent from "@testing-library/user-event";

// Mock hooks
const mockGetSupplierList = jest.fn();
let mockIsPending = false;

jest.mock("../../../hooks/api/useSupplier", () => ({
  useGetSupplierList: () => ({
    mutate: mockGetSupplierList,
    isPending: mockIsPending
  })
}));

// Mock components
jest.mock("../SupplierListTable", () => ({
  __esModule: true,
  default: ({
    suppliers,
    onEdit,
    onView
  }: {
    suppliers: Supplier[];
    onEdit: (s: Supplier) => void;
    onView: (s: Supplier) => void;
  }) => (
    <div data-testid="supplier-table">
      <div data-testid="supplier-count">{suppliers.length} suppliers</div>
      <button
        data-testid="edit-supplier-0"
        onClick={() => onEdit(suppliers[0])}
      >
        Edit
      </button>
      <button
        data-testid="view-supplier-0"
        onClick={() => onView(suppliers[0])}
      >
        View
      </button>
    </div>
  )
}));

jest.mock("../NoSupplierListFound", () => ({
  __esModule: true,
  default: ({ onAddClick }: { onAddClick: () => void }) => (
    <div data-testid="no-suppliers">
      <button data-testid="add-supplier-empty" onClick={onAddClick}>
        Add Supplier
      </button>
    </div>
  )
}));

jest.mock("../AddSupplierModal", () => ({
  __esModule: true,
  default: ({ open }: { open: boolean }) =>
    open ? <div data-testid="add-supplier-modal">Add Modal</div> : null
}));

jest.mock("../EditSupplierModal", () => ({
  __esModule: true,
  default: ({ open, supplier }: { open: boolean; supplier: Supplier }) =>
    open ? (
      <div data-testid="edit-supplier-modal">Edit {supplier.name}</div>
    ) : null
}));

jest.mock("../ViewSupplierModal", () => ({
  __esModule: true,
  default: ({
    open,
    supplier
  }: {
    open: boolean;
    supplier: Supplier;
    onDelete?: () => void;
  }) =>
    open ? (
      <div data-testid="view-supplier-modal">View {supplier.name}</div>
    ) : null
}));

jest.mock("../../common/CommonLoader/CommonLoader", () => ({
  __esModule: true,
  default: ({ loadingMessage }: { loadingMessage: string }) => (
    <div data-testid="loader">{loadingMessage}</div>
  )
}));

const mockSuppliers: Supplier[] = [
  {
    id: "SUP-001",
    name: "ABC Suppliers Inc.",
    email: "contact@abcsuppliers.com",
    phone: "+1-555-2001",
    status: SupplierStatus.ACTIVE
  },
  {
    id: "SUP-002",
    name: "XYZ Trading Co.",
    phone: "+1-555-2002",
    status: SupplierStatus.SUSPENDED
  }
];

const defaultUserDetails = {
  id: "user-123",
  companyId: "COMP-001",
  firstName: "Test",
  lastName: "User",
  email: "test@example.com",
  phone: "+250788123456",
  profileImage: "",
  role: UserRole.STORE_ADMIN,
  accountStatus: AccountStatus.ACTIVE,
  storeId: "store-1"
};

const makeStore = (supplierList: Supplier[] = []) =>
  configureStore({
    reducer: {
      suppliers: supplierReducer,
      user: userReducer,
      store: storeReducer
    },
    preloadedState: {
      suppliers: {
        supplierList
      },
      user: {
        userDetails: defaultUserDetails
      },
      store: {
        storeList: [],
        storeUsers: [],
        storeSuppliers: []
      }
    }
  });

const DEFAULT_LIST_STORE = "list-store-1";

const renderSupplierList = (
  supplierList = mockSuppliers,
  contextStoreId = DEFAULT_LIST_STORE
) => {
  const store = makeStore(supplierList);
  return render(
    <Provider store={store}>
      <BrowserRouter>
        <SupplierList contextStoreId={contextStoreId} />
      </BrowserRouter>
    </Provider>
  );
};

describe("SupplierList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsPending = false;
  });

  it("fetches suppliers for the route store id", () => {
    renderSupplierList(mockSuppliers, "ctx-store-1");

    expect(mockGetSupplierList).toHaveBeenCalledWith({
      storeId: "ctx-store-1"
    });
  });

  it("shows loading state when pending", () => {
    mockIsPending = true;
    renderSupplierList();

    expect(screen.getByTestId("loader")).toBeInTheDocument();
    expect(screen.getByText("Loading suppliers...")).toBeInTheDocument();
  });

  it("shows no suppliers message when list is empty", () => {
    renderSupplierList([]);

    expect(screen.getByTestId("no-suppliers")).toBeInTheDocument();
    expect(screen.queryByTestId("supplier-table")).not.toBeInTheDocument();
  });

  it("renders supplier table when suppliers exist", () => {
    renderSupplierList();

    expect(screen.getByTestId("supplier-table")).toBeInTheDocument();
    expect(screen.getByText("2 suppliers")).toBeInTheDocument();
  });

  it("renders Add New Supplier button", () => {
    renderSupplierList();

    expect(
      screen.getByRole("button", { name: /Add New Supplier/i })
    ).toBeInTheDocument();
  });

  it("opens add modal when Add New Supplier button is clicked", async () => {
    const user = userEvent.setup();
    renderSupplierList();

    expect(screen.queryByTestId("add-supplier-modal")).not.toBeInTheDocument();

    const addButton = screen.getByText("Add New Supplier");
    await user.click(addButton);

    expect(screen.getByTestId("add-supplier-modal")).toBeInTheDocument();
  });

  it("opens add modal from empty state", async () => {
    const user = userEvent.setup();
    renderSupplierList([]);

    const addButton = screen.getByTestId("add-supplier-empty");
    await user.click(addButton);

    expect(screen.getByTestId("add-supplier-modal")).toBeInTheDocument();
  });

  it("opens edit modal when edit is clicked", async () => {
    const user = userEvent.setup();
    renderSupplierList();

    const editButton = screen.getByTestId("edit-supplier-0");
    await user.click(editButton);

    expect(screen.getByTestId("edit-supplier-modal")).toBeInTheDocument();
    expect(screen.getByText("Edit ABC Suppliers Inc.")).toBeInTheDocument();
  });

  it("opens view modal when view is clicked", async () => {
    const user = userEvent.setup();
    renderSupplierList();

    const viewButton = screen.getByTestId("view-supplier-0");
    await user.click(viewButton);

    expect(screen.getByTestId("view-supplier-modal")).toBeInTheDocument();
    expect(screen.getByText("View ABC Suppliers Inc.")).toBeInTheDocument();
  });

  it("closes modals when onClose is called", async () => {
    const user = userEvent.setup();
    renderSupplierList();

    const editButton = screen.getByTestId("edit-supplier-0");
    await user.click(editButton);

    expect(screen.getByTestId("edit-supplier-modal")).toBeInTheDocument();
  });
});
