import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within
} from "@testing-library/react";
import "@testing-library/jest-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import CompanyEditFormModal from "../CompanyEditForm";
import profileReducer from "../../../store/slices/profileSlice";
import { CompanyData, ProfileData } from "../../Profile/types/profileTypes";
import { AccountStatus, UserRole } from "../../Profile/enums/profileEnums";
import { SENTRY_LOG_LEVEL } from "@kivunova/kivufrontendcommon";

// Mock translation and location hooks
// Note: Mock functions must be defined inside the factory function due to Jest hoisting
jest.mock("@kivunova/kivufrontendcommon", () => {
  const mockCaptureSentryException = jest.fn();
  const mockSendSentryLog = jest.fn();

  return {
    useKivunovaTranslation: () => ({ t: (_: string, def: string) => def }),
    BusinessType: {
      TECHNOLOGY: "TECHNOLOGY",
      RETAIL: "RETAIL",
      MANUFACTURING: "MANUFACTURING",
      SERVICES: "SERVICES"
    },
    BusinessTypeNamingMapping: {
      TECHNOLOGY: "Technology",
      RETAIL: "Retail",
      MANUFACTURING: "Manufacturing",
      SERVICES: "Services"
    },
    CountryFullName: {
      RW: "Rwanda"
    },
    SupportedCurrencyCountryMap: {
      RWF: { code: "RWF", label: "Rwandan Franc", labelTranslationKey: "rwf" },
      USD: { code: "USD", label: "US Dollar", labelTranslationKey: "usd" }
    },
    useRwandaLocation: () => ({
      getProvinces: jest.fn(() => [
        "Northern",
        "Southern",
        "Eastern",
        "Western",
        "Kigali"
      ]),
      getDistrictByProvince: jest.fn((province: string) => {
        if (province === "Northern") return ["Musanze", "Gicumbi", "Rulindo"];
        if (province === "Southern") return ["Huye", "Nyanza", "Muhanga"];
        return [];
      }),
      getSectors: jest.fn((province: string, district: string) => {
        if (province === "Northern" && district === "Musanze")
          return ["Muhoza", "Cyuve", "Busogo"];
        return [];
      }),
      getCells: jest.fn(
        (province: string, district: string, sector: string) => {
          if (
            province === "Northern" &&
            district === "Musanze" &&
            sector === "Muhoza"
          )
            return ["Kigali", "Karuziriro", "Rugezi"];
          return [];
        }
      ),
      getVillages: jest.fn(
        (province: string, district: string, sector: string, cell: string) => {
          if (
            province === "Northern" &&
            district === "Musanze" &&
            sector === "Muhoza" &&
            cell === "Kigali"
          )
            return ["Nyirangarama", "Kabeza", "Kimihurura"];
          return [];
        }
      ),
      loading: false
    }),
    captureSentryException: mockCaptureSentryException,
    sendSentryLog: mockSendSentryLog,
    SENTRY_LOG_LEVEL: {
      FATAL: "FATAL",
      ERROR: "ERROR",
      WARNING: "WARNING",
      INFO: "INFO",
      TRACE: "TRACE"
    }
  };
});

// Get the mocked functions after the mock is set up
const {
  captureSentryException: mockCaptureSentryException,
  sendSentryLog: mockSendSentryLog
} = jest.requireMock("@kivunova/kivufrontendcommon") as {
  captureSentryException: jest.Mock;
  sendSentryLog: jest.Mock;
};

// Mock useUpdateCompany hook
const mockMutateAsync = jest.fn();
let mockIsPending = false;

jest.mock("../../../hooks/api/useCompany", () => ({
  useUpdateCompany: () => ({
    mutateAsync: mockMutateAsync,
    isPending: mockIsPending
  })
}));

// Helper to create Redux store
const makeStore = (companyData?: CompanyData, profileData?: ProfileData) =>
  configureStore({
    reducer: { profile: profileReducer },
    preloadedState: {
      profile: {
        companyData,
        profileData,
        userData: null,
        loading: false,
        error: null
      }
    }
  });

// Mock company data (extends CompanyInfo with id)
const mockCompanyData: CompanyData = {
  id: "company-123",
  name: "Kivunova Ltd",
  businessType: "TECHNOLOGY",
  currencyCode: "RWF",
  registrationNumber: "REG-123",
  description: "Software company",
  address: {
    country: "Rwanda",
    province: "Northern",
    district: "Musanze",
    sector: "Muhoza",
    cell: "Kigali",
    village: "Nyirangarama",
    streetAddress: "Main Street 12"
  }
};

// Mock profile data
const mockProfileData: ProfileData = {
  id: "user-123",
  firstName: "John",
  lastName: "Doe",
  email: "john.doe@example.com",
  phone: "+250788123456",
  profileImage: "https://example.com/profile.jpg",
  role: UserRole.COMPANY_ADMIN,
  accountStatus: AccountStatus.ACTIVE,
  companyId: "company-123"
};

// captureSentryException and sendSentryLog are already mocked above

describe("CompanyEditFormModal", () => {
  const renderWithStore = (
    companyData = mockCompanyData,
    profileData = mockProfileData,
    onClose = jest.fn()
  ) => {
    const store = makeStore(companyData, profileData);
    return render(
      <Provider store={store}>
        <CompanyEditFormModal open={true} onClose={onClose} />
      </Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockMutateAsync.mockResolvedValue({});
    mockIsPending = false;
    mockCaptureSentryException.mockReset();
    mockSendSentryLog.mockReset();
  });

  it("renders all sections and buttons", () => {
    renderWithStore();

    expect(screen.getByText("Edit Company Details")).toBeInTheDocument();
    expect(screen.getByText("Company Address")).toBeInTheDocument();

    expect(screen.getByLabelText("Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Business Type")).toBeInTheDocument();
    expect(screen.getByLabelText("Currency code")).toBeInTheDocument();
    expect(screen.getByLabelText("Registration Number")).toBeInTheDocument();
    expect(screen.getByLabelText("Description")).toBeInTheDocument();

    expect(screen.getByLabelText("Country")).toBeInTheDocument();
    expect(screen.getByLabelText("Province")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: "Save Changes" })
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("renders all form fields with initial values", () => {
    renderWithStore();

    expect(screen.getByDisplayValue("Kivunova Ltd")).toBeInTheDocument();
    expect(screen.getByDisplayValue("REG-123")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Software company")).toBeInTheDocument();

    expect(screen.getByDisplayValue("Northern")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Musanze")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Muhoza")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Kigali")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Nyirangarama")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Main Street 12")).toBeInTheDocument();
  });

  it("shows validation error when name field is empty", async () => {
    renderWithStore();

    const nameInput = screen.getByLabelText("Name");
    fireEvent.change(nameInput, { target: { value: "" } });
    fireEvent.blur(nameInput);

    await waitFor(() => {
      expect(screen.getByText("Company name is required")).toBeInTheDocument();
    });
  });

  it("shows validation errors when submitting form with empty required fields", async () => {
    const incompleteData = {
      ...mockCompanyData,
      address: {
        ...mockCompanyData.address,
        province: "",
        district: "",
        sector: "",
        cell: "",
        village: ""
      }
    };

    renderWithStore(incompleteData);

    const nameInput = screen.getByLabelText("Name");
    fireEvent.change(nameInput, { target: { value: "Test Change" } });

    const saveButton = screen.getByRole("button", { name: "Save Changes" });
    await waitFor(() => expect(saveButton).toBeEnabled());

    // Find and submit the form directly
    const forms = document.querySelectorAll("form");
    const form = forms[0];
    fireEvent.submit(form);

    await waitFor(() => {
      expect(screen.getByText("Province is required")).toBeInTheDocument();
    });
  });

  it("resets dependent fields when province changes", async () => {
    renderWithStore();

    const provinceSelect = screen.getByLabelText("Province");
    fireEvent.mouseDown(provinceSelect);

    await waitFor(() => {
      expect(screen.getByRole("listbox")).toBeInTheDocument();
    });

    const southernOption = screen.getByRole("option", { name: "Southern" });
    fireEvent.click(southernOption);

    // Wait for the district field to be reset (value should be empty)
    await waitFor(() => {
      const districtHiddenInput = document.querySelector(
        'input[name="address.district"]'
      ) as HTMLInputElement;
      expect(districtHiddenInput?.value).toBe("");
    });
  });

  it("enables Save Changes button only when form is dirty", async () => {
    renderWithStore();

    const saveButton = screen.getByRole("button", { name: "Save Changes" });
    expect(saveButton).toBeDisabled();

    const nameInput = screen.getByLabelText("Name");
    fireEvent.change(nameInput, { target: { value: "Updated Company" } });

    await waitFor(() => expect(saveButton).toBeEnabled());
  });

  it("calls mutateAsync with correct UpdateCompanyInput structure", async () => {
    const onClose = jest.fn();
    renderWithStore(mockCompanyData, mockProfileData, onClose);

    const nameInput = screen.getByLabelText("Name");
    fireEvent.change(nameInput, { target: { value: "Updated Company Name" } });

    const saveButton = screen.getByRole("button", { name: "Save Changes" });
    await waitFor(() => expect(saveButton).toBeEnabled());

    // Find and submit the form directly
    const forms = document.querySelectorAll("form");
    const form = forms[0];
    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith({
        companyId: "company-123",
        updates: {
          id: "company-123",
          name: "Updated Company Name",
          businessType: "TECHNOLOGY",
          currencyCode: "RWF",
          registrationNumber: "REG-123",
          description: "Software company",
          address: {
            country: "Rwanda",
            province: "Northern",
            district: "Musanze",
            sector: "Muhoza",
            cell: "Kigali",
            village: "Nyirangarama",
            streetAddress: "Main Street 12"
          }
        }
      });
      expect(onClose).toHaveBeenCalled();
    });
  });

  it("handles form submission error gracefully", async () => {
    mockMutateAsync.mockRejectedValueOnce(new Error("Update failed"));

    const onClose = jest.fn();
    renderWithStore(mockCompanyData, mockProfileData, onClose);

    const nameInput = screen.getByLabelText("Name");
    fireEvent.change(nameInput, { target: { value: "Updated Name" } });

    const saveButton = screen.getByRole("button", { name: "Save Changes" });
    await waitFor(() => expect(saveButton).toBeEnabled());

    // Find and submit the form directly
    const forms = document.querySelectorAll("form");
    const form = forms[0];
    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalled();
      expect(mockCaptureSentryException).toHaveBeenCalledWith(
        "CompanyEdit: Failed to update company details",
        new Error("Update failed"),
        "user-123",
        "company-123",
        undefined,
        { action: "update-company", feature: "company-edit" }
      );
      expect(onClose).not.toHaveBeenCalled();
    });
  });

  it("calls onClose and resets form when clicking Cancel", async () => {
    const onClose = jest.fn();
    renderWithStore(mockCompanyData, mockProfileData, onClose);

    const nameInput = screen.getByLabelText("Name");
    fireEvent.change(nameInput, { target: { value: "Changed Name" } });

    const cancelButton = screen.getByRole("button", { name: "Cancel" });
    fireEvent.click(cancelButton);

    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("disables buttons while update is pending", () => {
    mockIsPending = true;
    renderWithStore();

    const saveButton = screen.getByRole("button", { name: "Save Changes" });
    const cancelButton = screen.getByRole("button", { name: "Cancel" });

    expect(saveButton).toBeDisabled();
    expect(cancelButton).toBeDisabled();

    mockIsPending = false;
  });

  it("shows all business type options in dropdown", async () => {
    renderWithStore();

    const businessTypeSelect = screen.getByLabelText("Business Type");
    fireEvent.mouseDown(businessTypeSelect);

    await waitFor(() => {
      const listbox = screen.getByRole("listbox");
      const options = within(listbox).getAllByRole("option");

      expect(options).toHaveLength(4);
      expect(
        within(listbox).getByRole("option", { name: "Technology" })
      ).toBeInTheDocument();
      expect(
        within(listbox).getByRole("option", { name: "Retail" })
      ).toBeInTheDocument();
      expect(
        within(listbox).getByRole("option", { name: "Manufacturing" })
      ).toBeInTheDocument();
      expect(
        within(listbox).getByRole("option", { name: "Services" })
      ).toBeInTheDocument();
    });
  });

  it("shows all currency options in dropdown", async () => {
    renderWithStore();

    const currencySelect = screen.getByLabelText("Currency code");
    fireEvent.mouseDown(currencySelect);

    await waitFor(() => {
      const listbox = screen.getByRole("listbox");
      expect(
        within(listbox).getByRole("option", { name: "Rwandan Franc" })
      ).toBeInTheDocument();
      expect(
        within(listbox).getByRole("option", { name: "US Dollar" })
      ).toBeInTheDocument();
    });
  });

  it("keeps country field disabled as Rwanda", () => {
    renderWithStore();

    const countrySelect = screen.getByLabelText("Country");
    expect(countrySelect).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByDisplayValue("Rwanda")).toBeInTheDocument();
  });

  it("resets form to original companyData when modal reopens", async () => {
    const { rerender } = renderWithStore();

    // Change a field
    const nameInput = screen.getByLabelText("Name");
    fireEvent.change(nameInput, { target: { value: "Changed Name" } });

    await waitFor(() => {
      expect(screen.getByDisplayValue("Changed Name")).toBeInTheDocument();
    });

    // Close and reopen modal
    const store = makeStore(mockCompanyData, mockProfileData);
    rerender(
      <Provider store={store}>
        <CompanyEditFormModal open={false} onClose={jest.fn()} />
      </Provider>
    );

    rerender(
      <Provider store={store}>
        <CompanyEditFormModal open={true} onClose={jest.fn()} />
      </Provider>
    );

    // Form should reset to original data
    await waitFor(() => {
      expect(screen.getByDisplayValue("Kivunova Ltd")).toBeInTheDocument();
    });
  });

  it("uses profileData.companyId when submitting updates", async () => {
    const customProfileData = {
      ...mockProfileData,
      companyId: "custom-company-id"
    };
    const onClose = jest.fn();
    renderWithStore(mockCompanyData, customProfileData, onClose);

    const nameInput = screen.getByLabelText("Name");
    fireEvent.change(nameInput, { target: { value: "Updated Name" } });

    const forms = document.querySelectorAll("form");
    const form = forms[0];
    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({
          companyId: "custom-company-id"
        })
      );
    });
  });

  it("sends CompanyInfo (without id) in updates field", async () => {
    const onClose = jest.fn();
    renderWithStore(mockCompanyData, mockProfileData, onClose);

    const descInput = screen.getByLabelText("Description");
    fireEvent.change(descInput, { target: { value: "Updated description" } });

    const forms = document.querySelectorAll("form");
    const form = forms[0];
    fireEvent.submit(form);

    await waitFor(() => {
      const callArg = mockMutateAsync.mock.calls[0][0];

      // Verify updates contains all CompanyData fields including id
      expect(callArg.updates).toHaveProperty("id");
      expect(callArg.updates).toHaveProperty("name");
      expect(callArg.updates).toHaveProperty("businessType");
      expect(callArg.updates).toHaveProperty("currencyCode");
      expect(callArg.updates).toHaveProperty("registrationNumber");
      expect(callArg.updates).toHaveProperty("description");
      expect(callArg.updates).toHaveProperty("address");

      // Verify the updated value
      expect(callArg.updates.description).toBe("Updated description");
    });
  });

  it("handles missing profileData.companyId gracefully", async () => {
    const profileWithoutCompanyId = {
      ...mockProfileData,
      companyId: undefined
    };

    const onClose = jest.fn();
    renderWithStore(mockCompanyData, profileWithoutCompanyId, onClose);

    const nameInput = screen.getByLabelText("Name");
    fireEvent.change(nameInput, { target: { value: "Updated Name" } });

    const forms = document.querySelectorAll("form");
    const form = forms[0];
    fireEvent.submit(form);

    await waitFor(() => {
      // The component returns early and logs to Sentry
      expect(mockSendSentryLog).toHaveBeenNthCalledWith(
        1,
        SENTRY_LOG_LEVEL.INFO,
        "CompanyEdit: Starting to update company details",
        "user-123",
        undefined,
        undefined,
        { action: "click-submit", feature: "company-edit" }
      );
      expect(mockSendSentryLog).toHaveBeenNthCalledWith(
        2,
        SENTRY_LOG_LEVEL.WARNING,
        "CompanyEdit: Missing companyId when updating company details",
        "user-123",
        undefined,
        undefined,
        { action: "submit", feature: "company-edit" }
      );
      // mutateAsync should NOT be called
      expect(mockMutateAsync).not.toHaveBeenCalled();
      // Modal should NOT close
      expect(onClose).not.toHaveBeenCalled();
    });
  });
});
