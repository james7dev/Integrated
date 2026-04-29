import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import UpdateStoreModal from "../UpdateStoreModal";
import storeReducer from "../../../store/slices/storeSlice";
import { CompanyStore, StoreAddress } from "../types/storeType";
import { StoreStatus } from "../enums/storeEnums";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { useUpdateStore } from "../../../hooks/api/useStore";
import { API_RESPONSE_CODE } from "@kivunova/kivufrontendcommon";
import {
  ALERT_BANNER_CODE,
  ALERT_BANNER_CODE_SEVERITY
} from "@kivunova/kivufrontendcommon";

import { isValidPhoneNumberForCountry as mockIsValidPhoneNumberForCountry } from "@kivunova/kivufrontendcommon";

// Mock dependencies
jest.mock("../../../hooks/api/useStore");

// Mock the entire module with proper implementations
// Note: We can't use jest.requireActual because the package uses import.meta
// Instead, we manually provide all needed exports
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  const mockIsValidFn = jest.fn(() => true);

  return {
    AlertBannerContext: React.createContext({
      alert: undefined,
      setAlert: jest.fn(),
      resetAlert: jest.fn()
    }),
    // Enums
    API_RESPONSE_CODE: {
      SUCCESS: "SUCCESS",
      ERROR: "ERROR"
    },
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
    // Hooks
    useRwandaLocation: () => ({
      getProvinces: jest.fn(() => [
        "Kigali City",
        "Eastern Province",
        "Western Province"
      ]),
      getDistrictByProvince: jest.fn((province: string) =>
        province === "Kigali City"
          ? ["Gasabo", "Kicukiro", "Nyarugenge"]
          : ["District 1", "District 2"]
      ),
      getSectors: jest.fn(() => ["Remera", "Kimironko", "Kacyiru"]),
      getCells: jest.fn(() => ["Rukiri I", "Rukiri II"]),
      getVillages: jest.fn(() => ["Amahoro", "Ubumwe"]),
      loading: false
    }),
    useKivunovaTranslation: () => ({
      t: (key: string, fallback: string) => fallback
    }),
    // Constants
    BRAND_COLOR: "#1976d2",
    BRAND_HOVER: "#1565c0",
    CountryFullName: { RW: "Rwanda" },
    PhoneCountryCodeMap: {
      "+250": { code: "+250", flag: "🇷🇼" },
      "+254": { code: "+254", flag: "🇰🇪" },
      "+256": { code: "+256", flag: "🇺🇬" }
    },
    // Utils
    splitPhoneNumber: (phone: string) => {
      if (!phone) return { code: "+250", number: "" };
      if (phone.startsWith("+250")) {
        return { code: "+250", number: phone.replace("+250", "") };
      }
      if (phone.startsWith("+254")) {
        return { code: "+254", number: phone.replace("+254", "") };
      }
      if (phone.startsWith("+256")) {
        return { code: "+256", number: phone.replace("+256", "") };
      }
      return { code: "+250", number: phone };
    },
    combinePhoneNumber: (code: string, number: string) => {
      if (!number) return "";
      return `${code}${number}`;
    },
    isValidPhoneNumberForCountry: mockIsValidFn,
    // GraphQL mocks (to avoid import.meta)
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
  };
});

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

const mockStore: CompanyStore = {
  id: "store-1",
  companyId: "company-123",
  name: "Downtown Store",
  contactEmail: "downtown@example.com",
  contactPhone: "+250782484464",
  address: createMockAddress(),
  status: StoreStatus.ACTIVE,
  supplierIds: []
};

const mockSetAlert = jest.fn();
const mockResetAlert = jest.fn();

const makeStore = () =>
  configureStore({
    reducer: { store: storeReducer },
    preloadedState: {
      store: {
        storeList: [mockStore],
        storeUsers: [],
        storeSuppliers: [],
        selectedStore: null,
        loading: false,
        error: null
      }
    }
  });

const renderWithProviders = (
  ui: React.ReactElement,
  {
    store = makeStore(),
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
    })
  } = {}
) =>
  render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AlertBannerContext.Provider
          value={{ setAlert: mockSetAlert, resetAlert: mockResetAlert }}
        >
          {ui}
        </AlertBannerContext.Provider>
      </QueryClientProvider>
    </Provider>
  );

describe("UpdateStoreModal", () => {
  const mockMutateAsync = jest.fn();
  const mockUpdateStore = {
    mutateAsync: mockMutateAsync,
    isPending: false,
    isError: false,
    isSuccess: false
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Reset validation to return true for each test
    (mockIsValidPhoneNumberForCountry as jest.Mock).mockReturnValue(true);
    (useUpdateStore as jest.Mock).mockReturnValue(mockUpdateStore);
  });

  describe("Modal Rendering", () => {
    it("renders modal when open is true", () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );
      expect(
        screen.getByRole("heading", { name: "Update Store" })
      ).toBeInTheDocument();
      expect(screen.getByLabelText("Store Name")).toBeInTheDocument();
      expect(screen.getByText("Store Address")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Update Store" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Cancel" })
      ).toBeInTheDocument();
    });

    it("does not render modal when open is false", () => {
      renderWithProviders(
        <UpdateStoreModal open={false} onClose={jest.fn()} store={mockStore} />
      );
      expect(
        screen.queryByRole("heading", { name: "Update Store" })
      ).not.toBeInTheDocument();
    });

    it("renders all form sections", () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );
      expect(screen.getByText("Basic Information")).toBeInTheDocument();
      expect(screen.getByText("Contact Information")).toBeInTheDocument();
      expect(screen.getByText("Store Address")).toBeInTheDocument();
    });
  });

  describe("Form Field Updates", () => {
    it("updates store name when input changes", () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );
      const nameInput = screen.getByLabelText("Store Name") as HTMLInputElement;
      fireEvent.change(nameInput, { target: { value: "New Store Name" } });
      expect(nameInput.value).toBe("New Store Name");
    });

    it("updates email when input changes", () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );
      const emailInput = screen.getByLabelText("Email") as HTMLInputElement;
      fireEvent.change(emailInput, {
        target: { value: "newemail@example.com" }
      });
      expect(emailInput.value).toBe("newemail@example.com");
    });

    it("updates phone number when input changes", () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );
      const phoneInput = screen.getByLabelText(
        "Phone Number"
      ) as HTMLInputElement;
      fireEvent.change(phoneInput, { target: { value: "781234567" } });
      expect(phoneInput.value).toBe("781234567");
    });

    it("updates street address when input changes", () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );
      const streetInput = screen.getByLabelText(
        "Street Address"
      ) as HTMLInputElement;
      fireEvent.change(streetInput, { target: { value: "KN 10 Ave" } });
      expect(streetInput.value).toBe("KN 10 Ave");
    });
  });

  describe("Status Selection", () => {
    it("changes status when dropdown is updated", async () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );

      // Find the status select by its content
      const statusSelects = screen.getAllByRole("combobox");
      const statusSelect = statusSelects.find(
        (select) => select.textContent === "Active"
      );

      expect(statusSelect).toBeInTheDocument();

      // Click to open the dropdown
      fireEvent.mouseDown(statusSelect!);

      // Wait for menu to open and be rendered
      await waitFor(
        () => {
          const listbox = document.querySelector('[role="listbox"]');
          expect(listbox).toBeInTheDocument();
        },
        { timeout: 1000 }
      );

      // Find the inactive option - try multiple methods
      await waitFor(
        async () => {
          // Method 1: Look for role="option"
          let menuItems = Array.from(
            document.querySelectorAll('[role="option"]')
          );

          // Method 2: If not found, look for MUI MenuItem class
          if (menuItems.length === 0) {
            menuItems = Array.from(
              document.querySelectorAll(".MuiMenuItem-root")
            );
          }

          // Method 3: Look in the listbox
          if (menuItems.length === 0) {
            const listbox = document.querySelector('[role="listbox"]');
            if (listbox) {
              menuItems = Array.from(listbox.querySelectorAll("li"));
            }
          }

          expect(menuItems.length).toBeGreaterThan(0);

          // Find the inactive option
          const inactiveOption = menuItems.find((item) => {
            const text = item.textContent?.toLowerCase() || "";
            return text.includes("inactive");
          });

          if (inactiveOption) {
            fireEvent.click(inactiveOption);

            // Verify the selection changed
            await waitFor(() => {
              const updatedSelects = screen.getAllByRole("combobox");
              const updatedStatusSelect = updatedSelects.find((select) =>
                select.textContent?.toLowerCase().includes("inactive")
              );
              expect(updatedStatusSelect).toBeTruthy();
            });
          }
        },
        { timeout: 2000 }
      );
    });
  });

  describe("Address Field Cascading", () => {
    it("clears dependent fields when province changes", async () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );

      // Verify initial state has Gasabo
      expect(screen.getByText("Gasabo")).toBeInTheDocument();

      // Find province select by looking for one with "Kigali City"
      const comboboxes = screen.getAllByRole("combobox");
      const provinceSelect = comboboxes.find(
        (cb) => cb.textContent === "Kigali City"
      );

      expect(provinceSelect).toBeInTheDocument();
      fireEvent.mouseDown(provinceSelect!);

      // Wait for the dropdown menu
      await waitFor(
        () => {
          const listbox = document.querySelector('[role="listbox"]');
          expect(listbox).toBeTruthy();
        },
        { timeout: 1000 }
      );

      // Find Eastern Province option and click it
      await waitFor(
        () => {
          const options = Array.from(
            document.querySelectorAll('[role="option"]')
          );
          const easternOption = options.find(
            (opt) => opt.textContent === "Eastern Province"
          );
          expect(easternOption).toBeTruthy();

          if (easternOption) {
            fireEvent.click(easternOption);
          }
        },
        { timeout: 1000 }
      );

      // Wait for the district field to be cleared
      await waitFor(
        () => {
          // Gasabo should no longer be in the document
          expect(screen.queryByText("Gasabo")).not.toBeInTheDocument();
        },
        { timeout: 1000 }
      );
    });

    it("shows district dropdown only when province is selected", () => {
      const storeWithoutAddress = {
        ...mockStore,
        address: {
          ...createMockAddress(),
          province: "",
          district: "",
          sector: "",
          cell: "",
          village: ""
        }
      };

      renderWithProviders(
        <UpdateStoreModal
          open={true}
          onClose={jest.fn()}
          store={storeWithoutAddress}
        />
      );

      // District field should not be visible when province is empty
      const comboboxes = screen.getAllByRole("combobox");
      const districtSelect = comboboxes.find((cb) => {
        const parent = cb.closest(".MuiFormControl-root");
        const label = parent?.querySelector("label")?.textContent;
        return label === "District";
      });

      expect(districtSelect).toBeUndefined();
    });
  });

  describe("Update Store Mutation", () => {
    it("calls updateStore mutation with correct payload on Update click", async () => {
      const onClose = jest.fn();
      mockMutateAsync.mockResolvedValue({
        updateStore: {
          code: API_RESPONSE_CODE.OK,
          store: { ...mockStore, name: "Updated Store" }
        }
      });

      renderWithProviders(
        <UpdateStoreModal open={true} onClose={onClose} store={mockStore} />
      );

      const nameInput = screen.getByLabelText("Store Name");
      fireEvent.change(nameInput, { target: { value: "Updated Store" } });

      await waitFor(() => {
        const updateButton = screen.getByRole("button", {
          name: "Update Store"
        });
        expect(updateButton).not.toBeDisabled();
      });

      const updateButton = screen.getByRole("button", { name: "Update Store" });
      fireEvent.click(updateButton);

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith(
          {
            storeId: mockStore.id,
            updates: {
              name: "Updated Store",
              status: StoreStatus.ACTIVE,
              contactEmail: mockStore.contactEmail,
              contactPhone: "+250782484464",
              address: createMockAddress()
            }
          },
          expect.any(Object)
        );
      });
    });

    it("shows success alert and closes modal on successful update", async () => {
      const onClose = jest.fn();

      // Mock the mutation to resolve with success
      const mockResponse = {
        updateStore: {
          code: API_RESPONSE_CODE.OK,
          store: { ...mockStore, name: "Updated Store" }
        }
      };

      mockMutateAsync.mockImplementation(async (payload, options) => {
        // Simulate async operation
        await Promise.resolve();
        // Call onSuccess callback
        if (options?.onSuccess) {
          options.onSuccess(mockResponse);
        }
        return mockResponse;
      });

      renderWithProviders(
        <UpdateStoreModal open={true} onClose={onClose} store={mockStore} />
      );

      const nameInput = screen.getByLabelText("Store Name");
      fireEvent.change(nameInput, { target: { value: "Updated Store" } });

      await waitFor(() => {
        const updateButton = screen.getByRole("button", {
          name: "Update Store"
        });
        expect(updateButton).not.toBeDisabled();
      });

      fireEvent.click(screen.getByRole("button", { name: "Update Store" }));

      await waitFor(
        () => {
          expect(mockSetAlert).toHaveBeenCalledWith({
            severity: ALERT_BANNER_CODE_SEVERITY.SUCCESS,
            code: ALERT_BANNER_CODE.STORE_UPDATED
          });
          expect(onClose).toHaveBeenCalled();
        },
        { timeout: 3000 }
      );
    });

    it("shows error alert on failed update", async () => {
      // Mock the mutation to resolve with failure
      const mockResponse = {
        updateStore: {
          code: ALERT_BANNER_CODE.STORE_UPDATE_FAILED,
          store: null
        }
      };

      mockMutateAsync.mockImplementation(async (payload, options) => {
        // Simulate async operation
        await Promise.resolve();
        // Call onSuccess with failure response
        if (options?.onSuccess) {
          options.onSuccess(mockResponse);
        }
        return mockResponse;
      });

      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );

      const nameInput = screen.getByLabelText("Store Name");
      fireEvent.change(nameInput, { target: { value: "Updated Store" } });

      await waitFor(() => {
        const updateButton = screen.getByRole("button", {
          name: "Update Store"
        });
        expect(updateButton).not.toBeDisabled();
      });

      fireEvent.click(screen.getByRole("button", { name: "Update Store" }));

      await waitFor(
        () => {
          expect(mockSetAlert).toHaveBeenCalledWith({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.STORE_UPDATE_FAILED
          });
        },
        { timeout: 3000 }
      );
    });

    it("shows error alert on mutation error", async () => {
      // Mock the mutation to reject
      mockMutateAsync.mockImplementation(async (payload, options) => {
        const error = new Error("Network error");
        // Simulate async operation then call onError
        await Promise.resolve();
        if (options?.onError) {
          options.onError(error);
        }
        throw error;
      });

      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );

      const nameInput = screen.getByLabelText("Store Name");
      fireEvent.change(nameInput, { target: { value: "Updated Store" } });

      await waitFor(() => {
        const updateButton = screen.getByRole("button", {
          name: "Update Store"
        });
        expect(updateButton).not.toBeDisabled();
      });

      fireEvent.click(screen.getByRole("button", { name: "Update Store" }));

      await waitFor(
        () => {
          expect(mockSetAlert).toHaveBeenCalledWith({
            severity: ALERT_BANNER_CODE_SEVERITY.ERROR,
            code: ALERT_BANNER_CODE.INTERNAL_ERROR
          });
        },
        { timeout: 3000 }
      );
    });

    it("disables update button when form is not dirty", () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );

      const updateButton = screen.getByRole("button", { name: "Update Store" });
      expect(updateButton).toBeDisabled();
    });

    it("enables update button when form is dirty", () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );

      const nameInput = screen.getByLabelText("Store Name");
      fireEvent.change(nameInput, { target: { value: "New Name" } });

      const updateButton = screen.getByRole("button", { name: "Update Store" });
      expect(updateButton).not.toBeDisabled();
    });
  });

  describe("Store Data Initialization", () => {
    it("renders all address fields with initial data", () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );

      // Check for status
      expect(screen.getByText("Active")).toBeInTheDocument();

      // Check for address fields
      expect(screen.getByText("Rwanda")).toBeInTheDocument();
      expect(screen.getByText("Kigali City")).toBeInTheDocument();
      expect(screen.getByText("Gasabo")).toBeInTheDocument();
      expect(screen.getByText("Remera")).toBeInTheDocument();
      expect(screen.getByText("Rukiri I")).toBeInTheDocument();
      expect(screen.getByText("Amahoro")).toBeInTheDocument();
      expect(screen.getByLabelText("Street Address")).toHaveValue("KN 5 Rd");
    });

    it("initializes with store name", () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );

      expect(screen.getByLabelText("Store Name")).toHaveValue("Downtown Store");
    });

    it("initializes with store email", () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );

      expect(screen.getByLabelText("Email")).toHaveValue(
        "downtown@example.com"
      );
    });

    it("initializes with store phone number", () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );

      expect(screen.getByLabelText("Phone Number")).toHaveValue("782484464");
    });
  });

  describe("Cancel Action", () => {
    it("calls onClose when cancel button is clicked", () => {
      const onClose = jest.fn();
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={onClose} store={mockStore} />
      );

      fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when close icon is clicked", () => {
      const onClose = jest.fn();
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={onClose} store={mockStore} />
      );

      // Find the close button in the header
      const header = screen
        .getByRole("heading", { name: "Update Store" })
        .closest("div");
      const iconButton = header?.querySelector("button");

      expect(iconButton).toBeInTheDocument();

      if (iconButton) {
        fireEvent.click(iconButton);
        expect(onClose).toHaveBeenCalledTimes(1);
      }
    });
  });

  describe("Loading State", () => {
    it("shows loading state on update button when mutation is pending", () => {
      (useUpdateStore as jest.Mock).mockReturnValue({
        ...mockUpdateStore,
        isPending: true
      });

      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );

      const nameInput = screen.getByLabelText("Store Name");
      fireEvent.change(nameInput, { target: { value: "New Name" } });

      const updateButton = screen.getByRole("button", { name: "Update Store" });
      expect(updateButton).toHaveAttribute("disabled");
    });
  });

  describe("Phone Number Validation", () => {
    it("shows error when phone number is invalid", async () => {
      renderWithProviders(
        <UpdateStoreModal open={true} onClose={jest.fn()} store={mockStore} />
      );

      // Set mock to return false for invalid phone
      (mockIsValidPhoneNumberForCountry as jest.Mock).mockReturnValue(false);

      // Enter invalid phone number
      const phoneInput = screen.getByLabelText("Phone Number");
      fireEvent.change(phoneInput, { target: { value: "123" } });

      await waitFor(() => {
        expect(
          screen.getByText("Invalid phone number for selected country")
        ).toBeInTheDocument();
      });

      // Verify update button is disabled due to phone error
      const updateButton = screen.getByRole("button", { name: "Update Store" });
      expect(updateButton).toBeDisabled();
    });
  });
});
