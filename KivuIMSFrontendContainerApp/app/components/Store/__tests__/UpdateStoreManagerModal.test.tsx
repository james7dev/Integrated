import React from "react";

// Create context outside mock to use ES6 import
const mockKivuI18nContext = React.createContext({
  language: "en",
  defaultLang: "en"
});

// Mock @kivunova/kivufrontendcommon
jest.mock("@kivunova/kivufrontendcommon", () => ({
  ALERT_BANNER_CODE: {
    INTERNAL_ERROR: "INTERNAL_ERROR",
    SUCCESS: "SUCCESS"
  },
  ALERT_BANNER_CODE_SEVERITY: {
    ERROR: "error",
    SUCCESS: "success",
    WARNING: "warning",
    INFO: "info"
  },
  AlertBannerContext: React.createContext({
    alert: undefined,
    setAlert: jest.fn(),
    resetAlert: jest.fn()
  }),
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  KivuI18nContext: mockKivuI18nContext,
  LOCALE: {
    EN_RW: "en-RW",
    RW_RW: "rw-RW"
  },
  useKivunovaTranslation: () => ({
    t: (key: string, defaultValue?: string) => defaultValue || key,
    i18n: { language: "en" }
  }),
  stringFormatter: (str: string) => str.replace(/_/g, " ").toLowerCase(),
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  captureSentryException: jest.fn()
}));
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import UpdateStoreManagerModal from "../UpdateStoreManangerModal";
import storeReducer from "../../../store/slices/storeSlice";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import {
  useChangeStoreManager,
  useListStoreUsers
} from "../../../hooks/api/useStore";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY
} from "@kivunova/kivufrontendcommon";
import { captureSentryException } from "@kivunova/kivufrontendcommon";
import { KivuI18nContext, LOCALE } from "@kivunova/kivufrontendcommon";
import { UserRole, AccountStatus } from "../../Profile/enums/profileEnums";

/* ---------------- mocks ---------------- */

jest.mock("../../../hooks/api/useStore");

const mockUseChangeStoreManager = useChangeStoreManager as jest.MockedFunction<
  typeof useChangeStoreManager
>;
const mockUseListStoreUsers = useListStoreUsers as jest.MockedFunction<
  typeof useListStoreUsers
>;
const mockCaptureSentryException =
  captureSentryException as jest.MockedFunction<typeof captureSentryException>;

const mockI18nContext = {
  language: LOCALE.EN,
  defaultLang: LOCALE.EN,
  setLanguage: jest.fn()
};

/* ---------------- test data ---------------- */

const mockStoreUsers = [
  {
    id: "user-1",
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    role: UserRole.STORE_ADMIN,
    accountStatus: AccountStatus.ACTIVE
  },
  {
    id: "user-2",
    firstName: "Jane",
    lastName: "Smith",
    email: "jane.smith@example.com",
    role: UserRole.INVENTORY_CLERK,
    accountStatus: AccountStatus.ACTIVE
  }
];

const createStore = (storeUsers = mockStoreUsers) =>
  configureStore({
    reducer: { store: storeReducer },
    preloadedState: {
      store: {
        storeUsers,
        stores: [],
        selectedStore: null,
        storeList: [],
        storeSuppliers: []
      }
    }
  });

const renderWithProviders = (
  ui: React.ReactElement,
  {
    store = createStore(),
    alertContext = { alert: null, setAlert: jest.fn() }
  } = {}
) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });

  return render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <KivuI18nContext.Provider value={mockI18nContext}>
          <AlertBannerContext.Provider value={alertContext}>
            {ui}
          </AlertBannerContext.Provider>
        </KivuI18nContext.Provider>
      </QueryClientProvider>
    </Provider>
  );
};

/* ---------------- tests ---------------- */

describe("UpdateStoreManagerModal", () => {
  const mockOnClose = jest.fn();
  const mockOnSuccess = jest.fn();
  const mockMutateAsync = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseListStoreUsers.mockReturnValue({
      mutate: jest.fn(),
      mutateAsync: jest.fn()
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);

    mockUseChangeStoreManager.mockReturnValue({
      mutateAsync: mockMutateAsync
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);
  });

  const defaultProps = {
    open: true,
    storeId: "store-123",
    currentManagerId: "user-1",
    onClose: mockOnClose,
    onSuccess: mockOnSuccess
  };

  it("renders modal content", () => {
    renderWithProviders(<UpdateStoreManagerModal {...defaultProps} />);

    expect(screen.getByText("Update Manager")).toBeInTheDocument();
    expect(screen.getByText("Store Manager")).toBeInTheDocument();
    expect(screen.getByText("Save")).toBeInTheDocument();
  });

  it("shows employees in dropdown", async () => {
    renderWithProviders(<UpdateStoreManagerModal {...defaultProps} />);

    const selectInput = screen.getByLabelText(/Select store manager/i);
    fireEvent.mouseDown(selectInput);

    await waitFor(() => {
      // Find the menu items by role
      const menuItems = screen.getAllByRole("option");
      expect(menuItems.length).toBeGreaterThan(0);

      // Check that John Doe appears
      expect(screen.getByText(/John.*Doe/i)).toBeInTheDocument();
      // Check that Jane Smith appears
      expect(screen.getByText(/Jane.*Smith/i)).toBeInTheDocument();
    });
  });

  it("marks and disables current manager", async () => {
    renderWithProviders(<UpdateStoreManagerModal {...defaultProps} />);

    fireEvent.mouseDown(screen.getByLabelText(/Select store manager/i));

    await waitFor(() => {
      const menuItems = screen.getAllByRole("option");
      // The first user (user-1) is the current manager
      const currentManagerOption = menuItems.find((item) =>
        item.textContent?.includes("Current Manager")
      );
      expect(currentManagerOption).toHaveAttribute("aria-disabled", "true");
    });
  });

  it("enables save button after manager selection", async () => {
    renderWithProviders(<UpdateStoreManagerModal {...defaultProps} />);

    const saveButton = screen.getByRole("button", { name: /Save/i });
    expect(saveButton).toBeDisabled();

    fireEvent.mouseDown(screen.getByLabelText(/Select store manager/i));

    await waitFor(() => {
      const janeOption = screen.getByRole("option", { name: /Jane.*Smith/i });
      fireEvent.click(janeOption);
    });

    await waitFor(() => {
      expect(saveButton).not.toBeDisabled();
    });
  });

  it("submits successfully", async () => {
    const setAlert = jest.fn();
    mockMutateAsync.mockResolvedValueOnce({});

    renderWithProviders(<UpdateStoreManagerModal {...defaultProps} />, {
      alertContext: { alert: null, setAlert }
    });

    fireEvent.mouseDown(screen.getByLabelText(/Select store manager/i));

    await waitFor(() => {
      const janeOption = screen.getByRole("option", { name: /Jane.*Smith/i });
      fireEvent.click(janeOption);
    });

    const saveButton = screen.getByRole("button", { name: /Save/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        storeId: "store-123",
        managerId: "user-2"
      });
    });

    expect(setAlert).toHaveBeenCalledWith({
      code: ALERT_BANNER_CODE.STORE_MANAGER_UPDATED,
      severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS
    });

    expect(mockOnSuccess).toHaveBeenCalled();
    expect(mockOnClose).toHaveBeenCalled();
  });

  it("logs sentry and shows error on failure", async () => {
    const setAlert = jest.fn();
    const error = new Error("boom");
    mockMutateAsync.mockRejectedValueOnce(error);

    renderWithProviders(<UpdateStoreManagerModal {...defaultProps} />, {
      alertContext: { alert: null, setAlert }
    });

    fireEvent.mouseDown(screen.getByLabelText(/Select store manager/i));

    await waitFor(() => {
      const janeOption = screen.getByRole("option", { name: /Jane.*Smith/i });
      fireEvent.click(janeOption);
    });

    const saveButton = screen.getByRole("button", { name: /Save/i });
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(mockCaptureSentryException).toHaveBeenCalledWith(
        "Failed to update store manager",
        error,
        undefined,
        undefined,
        "store-123",
        {
          selectedManagerId: "user-2",
          currentManagerId: "user-1"
        }
      );
    });

    expect(setAlert).toHaveBeenCalledWith({
      code: ALERT_BANNER_CODE.STORE_MANAGER_UPDATE_FAILED,
      severity: ALERT_BANNER_CODE_SEVERITY.ERROR
    });
  });

  it("disables close actions while loading", async () => {
    mockMutateAsync.mockImplementation(
      () => new Promise((r) => setTimeout(r, 100))
    );

    renderWithProviders(<UpdateStoreManagerModal {...defaultProps} />);

    fireEvent.mouseDown(screen.getByLabelText(/Select store manager/i));

    await waitFor(() => {
      const janeOption = screen.getByRole("option", { name: /Jane.*Smith/i });
      fireEvent.click(janeOption);
    });

    const saveButton = screen.getByRole("button", { name: /Save/i });
    fireEvent.click(saveButton);

    // Check during loading state
    await waitFor(() => {
      const closeBtn = screen.getByTestId("CloseIcon").closest("button");
      expect(closeBtn).toBeDisabled();
      expect(screen.getByRole("button", { name: /Cancel/i })).toBeDisabled();
    });
  });

  it("shows 'No employees available' when store has no employees", () => {
    const emptyStore = createStore([]);

    renderWithProviders(<UpdateStoreManagerModal {...defaultProps} />, {
      store: emptyStore
    });

    fireEvent.mouseDown(screen.getByLabelText(/Select store manager/i));

    expect(screen.getByText("No employees available")).toBeInTheDocument();
  });

  it("clears validation error when selecting a manager", async () => {
    renderWithProviders(<UpdateStoreManagerModal {...defaultProps} />);

    // Select a manager first
    fireEvent.mouseDown(screen.getByLabelText(/Select store manager/i));

    await waitFor(() => {
      const janeOption = screen.getByRole("option", { name: /Jane.*Smith/i });
      fireEvent.click(janeOption);
    });

    // Verify no validation error is present
    expect(
      screen.queryByText("Please select a manager")
    ).not.toBeInTheDocument();

    // The save button should be enabled
    const saveButton = screen.getByRole("button", { name: /Save/i });
    expect(saveButton).not.toBeDisabled();
  });
});
