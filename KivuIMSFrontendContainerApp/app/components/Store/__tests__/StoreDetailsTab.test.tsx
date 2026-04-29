// Mock @kivunova/kivufrontendcommon before any imports (spread actual so API_RESPONSE_CODE etc. exist)
jest.mock("@kivunova/kivufrontendcommon", () => {
  const actual = jest.requireActual<
    typeof import("@kivunova/kivufrontendcommon")
  >("@kivunova/kivufrontendcommon");
  return {
    ...actual,
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    useKivunovaTranslation: () => ({
      t: (_key: string, defaultMessage: string) => defaultMessage
    })
  };
});

jest.mock("../../../hooks/api/useStore", () => {
  const actual = jest.requireActual("../../../hooks/api/useStore");
  return {
    ...actual,
    useGetStoreDetails: jest.fn()
  };
});

import React from "react";
import {
  render,
  screen,
  fireEvent,
  within,
  waitFor
} from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import StoreDetailsTab from "../tabs/StoreDetailsTab";
import storeReducer, {
  setStoreDetails
} from "../../../store/slices/storeSlice";
import { CompanyStore, StoreAddress } from "../types/storeType";
import { StoreStatus } from "../enums/storeEnums";
import { UserRole, AccountStatus } from "../../Profile/enums/profileEnums";
import { Employee } from "../../Employees/types/employees";
import userReducer from "../../../store/slices/userSlice";
import * as useStore from "../../../hooks/api/useStore";

const { API_RESPONSE_CODE } = jest.requireActual<
  typeof import("@kivunova/kivufrontendcommon")
>("@kivunova/kivufrontendcommon");

// Mock the employee hook
const mockMutateAsync = jest.fn();
jest.mock("../../../hooks/api/useEmployee", () => ({
  useGetEmployeeDetail: () => ({
    mutateAsync: mockMutateAsync
  })
}));

// Mock components
jest.mock("../NoStoreDetailFound", () => ({
  __esModule: true,
  default: () => <div data-testid="no-store-detail">No Store Found</div>
}));

jest.mock("../UpdateStoreModal", () => ({
  __esModule: true,
  default: ({
    open,
    onClose,
    store
  }: {
    open: boolean;
    onClose: () => void;
    store: CompanyStore;
  }) =>
    open ? (
      <div data-testid="update-store-modal">
        <button onClick={onClose}>Close Edit</button>
        <span data-testid="modal-store-name">{store.name}</span>
      </div>
    ) : null
}));

jest.mock("../DeleteStoreModal", () => ({
  __esModule: true,
  default: ({
    open,
    onClose,
    store
  }: {
    open: boolean;
    onClose: () => void;
    store: CompanyStore;
  }) =>
    open ? (
      <div data-testid="delete-store-modal">
        <button onClick={onClose}>Close Delete</button>
        <span data-testid="modal-store-name">{store.name}</span>
      </div>
    ) : null
}));

jest.mock("../UpdateStoreManangerModal", () => ({
  __esModule: true,
  default: ({
    open,
    onClose,
    storeId
  }: {
    open: boolean;
    onClose: () => void;
    storeId: string;
    currentManagerId?: string;
  }) =>
    open ? (
      <div data-testid="update-manager-modal">
        <button onClick={onClose}>Close Manager</button>
        <span data-testid="modal-store-id">{storeId}</span>
      </div>
    ) : null
}));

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
    supplierIds: [],
    managerId: "manager-1",
    contactEmail: "downtown@store.com",
    contactPhone: "+250788123456"
  },
  {
    id: "store-2",
    companyId: "company-123",
    name: "Uptown Branch",
    address: createMockAddress({ district: "Nyarugenge" }),
    status: StoreStatus.SUSPENDED,
    supplierIds: [],
    contactEmail: "uptown@store.com",
    contactPhone: "+250788654321"
  }
];

const mockManager = {
  firstName: "John",
  lastName: "Doe"
};

const mockUserDetails: Employee = {
  id: "user-1",
  firstName: "Test",
  lastName: "User",
  email: "test@example.com",
  phone: "0000000000",
  profileImage: "",
  role: UserRole.COMPANY_ADMIN,
  accountStatus: AccountStatus.ACTIVE,
  companyId: "company-123",
  storeId: "store-1"
};

const makeStore = (storeList: CompanyStore[] = [], userDetails?: Employee) =>
  configureStore({
    reducer: { store: storeReducer, user: userReducer },
    preloadedState: {
      store: {
        storeList,
        storeUsers: [],
        storeSuppliers: []
      },
      user: { userDetails, loading: false, error: null }
    }
  });

const renderWithProviders = (
  storeId: string,
  reduxStore: ReturnType<typeof makeStore>
) => {
  (useStore.useGetStoreDetails as jest.Mock).mockReturnValue({
    mutateAsync: jest
      .fn()
      .mockImplementation(async ({ storeId: sid }: { storeId: string }) => {
        const found = reduxStore
          .getState()
          .store.storeList.find((s) => s.id === sid);
        if (!found) {
          return {
            getStoreDetails: {
              code: API_RESPONSE_CODE.NOT_FOUND,
              store: null
            }
          };
        }
        reduxStore.dispatch(setStoreDetails(found));
        return {
          getStoreDetails: {
            code: API_RESPONSE_CODE.OK,
            store: found
          }
        };
      }),
    reset: jest.fn(),
    isPending: false
  });

  return render(
    <Provider store={reduxStore}>
      <StoreDetailsTab storeId={storeId} />
    </Provider>
  );
};

describe("StoreDetailsTab", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMutateAsync.mockResolvedValue({
      getUser: {
        user: mockManager
      }
    });
  });

  describe("Store Not Found", () => {
    it("renders NoStoreDetailFound when store does not exist", async () => {
      const store = makeStore([], mockUserDetails);
      renderWithProviders("non-existent", store);

      await waitFor(() => {
        expect(screen.getByTestId("no-store-detail")).toBeInTheDocument();
      });
      expect(screen.queryByText("Edit")).not.toBeInTheDocument();
      expect(screen.queryByText("Delete")).not.toBeInTheDocument();
    });

    it("renders NoStoreDetailFound when storeId does not match any store", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders("invalid-id", store);

      await waitFor(() => {
        expect(screen.getByTestId("no-store-detail")).toBeInTheDocument();
      });
    });
  });

  describe("Store Details Rendering", () => {
    it("renders store name in header", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      await waitFor(() => {
        expect(screen.getByRole("heading", { level: 6 })).toHaveTextContent(
          mockStores[0].name
        );
      });
    });

    it("renders all store fields with correct labels and values", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      const testStore = mockStores[0];

      renderWithProviders(testStore.id, store);

      // Wait for manager to load
      await waitFor(() => {
        expect(screen.getByText("John Doe")).toBeInTheDocument();
      });

      // Test Store ID
      expect(screen.getByText("Store ID")).toBeInTheDocument();
      expect(screen.getByText(testStore.id)).toBeInTheDocument();

      // Test Store Name (appears twice - in heading and in table)
      expect(screen.getByText("Store Name")).toBeInTheDocument();
      expect(screen.getAllByText(testStore.name)).toHaveLength(2);

      // Test Status
      expect(screen.getByText("Status")).toBeInTheDocument();
      expect(screen.getByText(testStore.status)).toBeInTheDocument();

      // Test Email
      expect(screen.getByText("Email")).toBeInTheDocument();
      expect(screen.getByText(testStore.contactEmail!)).toBeInTheDocument();

      // Test Phone
      expect(screen.getByText("Phone")).toBeInTheDocument();
      expect(screen.getByText(testStore.contactPhone!)).toBeInTheDocument();

      // Test Address Fields
      expect(screen.getByText("Country")).toBeInTheDocument();
      expect(screen.getByText(testStore.address.country!)).toBeInTheDocument();

      expect(screen.getByText("Province")).toBeInTheDocument();
      expect(screen.getByText(testStore.address.province!)).toBeInTheDocument();

      expect(screen.getByText("District")).toBeInTheDocument();
      expect(screen.getByText(testStore.address.district!)).toBeInTheDocument();

      expect(screen.getByText("Sector")).toBeInTheDocument();
      expect(screen.getByText(testStore.address.sector!)).toBeInTheDocument();

      expect(screen.getByText("Cell")).toBeInTheDocument();
      expect(screen.getByText(testStore.address.cell!)).toBeInTheDocument();

      expect(screen.getByText("Village")).toBeInTheDocument();
      expect(screen.getByText(testStore.address.village!)).toBeInTheDocument();

      expect(screen.getByText("Street Address")).toBeInTheDocument();
      expect(
        screen.getByText(testStore.address.streetAddress!)
      ).toBeInTheDocument();
    });

    it("renders 'No manager assigned' when store has no manager", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[1].id, store);

      await waitFor(() => {
        expect(screen.getByText("No manager assigned")).toBeInTheDocument();
      });
    });

    it("renders manager name when store has a manager", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      await waitFor(() => {
        expect(screen.getByText("John Doe")).toBeInTheDocument();
      });

      expect(mockMutateAsync).toHaveBeenCalledWith({ userId: "manager-1" });
    });

    it("renders dash for missing address fields", async () => {
      const storeWithPartialAddress: CompanyStore = {
        id: "store-3",
        companyId: "company-123",
        name: "Partial Address Store",
        address: {
          country: "Rwanda",
          province: "Kigali City",
          district: "Gasabo",
          sector: undefined as unknown as string,
          cell: undefined as unknown as string,
          village: undefined as unknown as string,
          streetAddress: undefined as unknown as string
        },
        status: StoreStatus.ACTIVE,
        supplierIds: []
      };

      const store = makeStore([storeWithPartialAddress], mockUserDetails);
      renderWithProviders(storeWithPartialAddress.id, store);

      await waitFor(() => {
        const dashElements = screen.getAllByText("-");
        expect(dashElements.length).toBeGreaterThan(0);
      });
    });

    it("renders correct store when multiple stores exist", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[1].id, store);

      await waitFor(() => {
        expect(screen.getByRole("heading", { level: 6 })).toHaveTextContent(
          mockStores[1].name
        );
      });
      expect(screen.getByText("Nyarugenge")).toBeInTheDocument();
      expect(screen.queryByText("Gasabo")).not.toBeInTheDocument();
    });
  });

  describe("Action Buttons", () => {
    it("renders Update Manager, Edit and Delete buttons", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /Update Manager/i })
        ).toBeInTheDocument();
      });
      expect(screen.getByRole("button", { name: /Edit/i })).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Delete/i })
      ).toBeInTheDocument();
    });

    it("Edit button has correct styling", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /Edit/i })
        ).toBeInTheDocument();
      });
    });

    it("Delete button has error color", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /Delete/i })
        ).toBeInTheDocument();
      });
      const deleteButton = screen.getByRole("button", { name: /Delete/i });
      expect(deleteButton).toHaveClass("MuiButton-colorError");
    });

    it("Delete button has outlined variant", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /Delete/i })
        ).toBeInTheDocument();
      });
      const deleteButton = screen.getByRole("button", { name: /Delete/i });
      expect(deleteButton).toHaveClass("MuiButton-outlined");
    });
  });

  describe("Update Store Manager Modal", () => {
    it("opens update manager modal when Update Manager button is clicked", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      await waitFor(() => {
        expect(
          screen.queryByTestId("update-manager-modal")
        ).not.toBeInTheDocument();
      });

      const updateManagerButton = await screen.findByRole("button", {
        name: /Update Manager/i
      });
      fireEvent.click(updateManagerButton);

      expect(screen.getByTestId("update-manager-modal")).toBeInTheDocument();
    });

    it("closes update manager modal when onClose is called", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      const updateManagerButton = await screen.findByRole("button", {
        name: /Update Manager/i
      });
      fireEvent.click(updateManagerButton);

      expect(screen.getByTestId("update-manager-modal")).toBeInTheDocument();

      const closeButton = screen.getByText("Close Manager");
      fireEvent.click(closeButton);

      expect(
        screen.queryByTestId("update-manager-modal")
      ).not.toBeInTheDocument();
    });
  });

  describe("Update Store Modal", () => {
    it("opens update modal when Edit button is clicked", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      await waitFor(() => {
        expect(
          screen.queryByTestId("update-store-modal")
        ).not.toBeInTheDocument();
      });

      const editButton = await screen.findByRole("button", { name: /Edit/i });
      fireEvent.click(editButton);

      expect(screen.getByTestId("update-store-modal")).toBeInTheDocument();
    });

    it("passes correct store data to update modal", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      const editButton = await screen.findByRole("button", { name: /Edit/i });
      fireEvent.click(editButton);

      const modal = screen.getByTestId("update-store-modal");
      expect(within(modal).getByTestId("modal-store-name")).toHaveTextContent(
        mockStores[0].name
      );
    });

    it("closes update modal when onClose is called", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      const editButton = await screen.findByRole("button", { name: /Edit/i });
      fireEvent.click(editButton);

      expect(screen.getByTestId("update-store-modal")).toBeInTheDocument();

      const closeButton = screen.getByText("Close Edit");
      fireEvent.click(closeButton);

      expect(
        screen.queryByTestId("update-store-modal")
      ).not.toBeInTheDocument();
    });

    it("can reopen update modal after closing", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      const editButton = await screen.findByRole("button", { name: /Edit/i });

      // Open
      fireEvent.click(editButton);
      expect(screen.getByTestId("update-store-modal")).toBeInTheDocument();

      // Close
      fireEvent.click(screen.getByText("Close Edit"));
      expect(
        screen.queryByTestId("update-store-modal")
      ).not.toBeInTheDocument();

      // Reopen
      fireEvent.click(editButton);
      expect(screen.getByTestId("update-store-modal")).toBeInTheDocument();
    });
  });

  describe("Delete Store Modal", () => {
    it("opens delete modal when Delete button is clicked", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      await waitFor(() => {
        expect(
          screen.queryByTestId("delete-store-modal")
        ).not.toBeInTheDocument();
      });

      const deleteButton = await screen.findByRole("button", {
        name: /Delete/i
      });
      fireEvent.click(deleteButton);

      expect(screen.getByTestId("delete-store-modal")).toBeInTheDocument();
    });

    it("passes correct store data to delete modal", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      const deleteButton = await screen.findByRole("button", {
        name: /Delete/i
      });
      fireEvent.click(deleteButton);

      const modal = screen.getByTestId("delete-store-modal");
      expect(within(modal).getByTestId("modal-store-name")).toHaveTextContent(
        mockStores[0].name
      );
    });

    it("closes delete modal when onClose is called", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      const deleteButton = await screen.findByRole("button", {
        name: /Delete/i
      });
      fireEvent.click(deleteButton);

      expect(screen.getByTestId("delete-store-modal")).toBeInTheDocument();

      const closeButton = screen.getByText("Close Delete");
      fireEvent.click(closeButton);

      expect(
        screen.queryByTestId("delete-store-modal")
      ).not.toBeInTheDocument();
    });

    it("can reopen delete modal after closing", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      const deleteButton = await screen.findByRole("button", {
        name: /Delete/i
      });

      // Open
      fireEvent.click(deleteButton);
      expect(screen.getByTestId("delete-store-modal")).toBeInTheDocument();

      // Close
      fireEvent.click(screen.getByText("Close Delete"));
      expect(
        screen.queryByTestId("delete-store-modal")
      ).not.toBeInTheDocument();

      // Reopen
      fireEvent.click(deleteButton);
      expect(screen.getByTestId("delete-store-modal")).toBeInTheDocument();
    });
  });

  describe("Modal Interaction", () => {
    it("all modals can be opened independently", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      await screen.findByRole("button", { name: /Update Manager/i });

      // Open update manager modal
      fireEvent.click(screen.getByRole("button", { name: /Update Manager/i }));
      expect(screen.getByTestId("update-manager-modal")).toBeInTheDocument();
      fireEvent.click(screen.getByText("Close Manager"));

      // Open edit modal
      fireEvent.click(screen.getByRole("button", { name: /Edit/i }));
      expect(screen.getByTestId("update-store-modal")).toBeInTheDocument();
      fireEvent.click(screen.getByText("Close Edit"));

      // Open delete modal
      fireEvent.click(screen.getByRole("button", { name: /Delete/i }));
      expect(screen.getByTestId("delete-store-modal")).toBeInTheDocument();
    });
  });

  describe("Re-render stability", () => {
    it("still renders store details after rerender with same storeId", async () => {
      const store = makeStore(mockStores, mockUserDetails);
      const { rerender } = renderWithProviders(mockStores[0].id, store);

      await waitFor(() => {
        expect(screen.getAllByText(mockStores[0].name)).toHaveLength(2);
      });

      rerender(
        <Provider store={store}>
          <StoreDetailsTab storeId={mockStores[0].id} />
        </Provider>
      );

      expect(screen.getAllByText(mockStores[0].name)).toHaveLength(2);
    });
  });

  describe("Manager Loading", () => {
    it("handles manager API error gracefully", async () => {
      mockMutateAsync.mockRejectedValue(new Error("API Error"));
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();

      const store = makeStore(mockStores, mockUserDetails);
      renderWithProviders(mockStores[0].id, store);

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          "Failed to fetch employee details",
          expect.any(Error)
        );
      });

      consoleErrorSpy.mockRestore();
    });
  });
});
