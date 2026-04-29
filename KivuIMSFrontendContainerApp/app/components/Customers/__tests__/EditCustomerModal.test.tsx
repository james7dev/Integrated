import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import userEvent from "@testing-library/user-event";
import EditCustomerModal from "../EditCustomerModal";
import { CustomerType } from "../enums/customerType";
import { Customer } from "../types/customer";

// Mock functions
const mockCombinePhoneNumber = jest.fn((countryCode: string, phone: string) => {
  const codes: Record<string, string> = {
    RW: "+250",
    US: "+1",
    UK: "+44"
  };
  return `${codes[countryCode] || codes.RW}${phone}`;
});

const mockValidatePhoneWithCountrySelection = jest.fn(() => true);
const mockIsValidPhoneNumberForCountry = jest.fn(() => true);
const mockGetDefaultCountryCode = jest.fn(() => "RW");
const mockValidatePhoneUtil = jest.fn(() => true);

// Single consolidated mock for @kivunova/kivufrontendcommon
jest.mock("@kivunova/kivufrontendcommon", () => ({
  Address:
    {} as unknown as typeof import("@kivunova/kivufrontendcommon").Address,
  BRAND_COLOR: "#6f49c9",
  BRAND_HOVER: "#5a3ba8",
  PhoneCountryCodeMap: {
    RW: { code: "+250", flag: "🇷🇼", name: "Rwanda" },
    US: { code: "+1", flag: "🇺🇸", name: "United States" },
    UK: { code: "+44", flag: "🇬🇧", name: "United Kingdom" }
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  combinePhoneNumber: (...args: any[]) => mockCombinePhoneNumber(...args),
  stringFormatter: jest.fn((str: string) => str),
  useKivunovaTranslation: () => ({
    t: (_key: string, defaultValue: string) => defaultValue
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  validatePhoneWithCountrySelection: (...args: any[]) =>
    mockValidatePhoneWithCountrySelection(...args),
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  isValidPhoneNumberForCountry: (...args: any[]) =>
    mockIsValidPhoneNumberForCountry(...args),
  getDefaultCountryCode: () => mockGetDefaultCountryCode()
}));

// Mock hooks
const mockUpdateCustomer = jest.fn();
let mockUpdatePending = false;

jest.mock("../../../hooks/api/useCustomer", () => ({
  useUpdateCustomer: () => ({
    mutateAsync: mockUpdateCustomer,
    isPending: mockUpdatePending
  })
}));

// Mock AddressForm component
jest.mock("../../common/AddressForm/AddressForm", () => ({
  __esModule: true,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  default: ({ control }: { control }) => (
    <div data-testid="address-form">Address Form Mock</div>
  )
}));

// Mock Redux store
const createMockStore = (companyId = "COMP-001") => {
  return configureStore({
    reducer: {
      user: () => ({
        userDetails: { companyId }
      }),
      profile: () => ({
        companyData: null
      }),
      employees: () => ({
        employeeDetail: null
      }),
      store: () => ({
        storeDetails: null
      })
    }
  });
};

// Mock customer data
const mockIndividualCustomer: Customer = {
  id: "CUST-001",
  companyId: "COMP-001",
  name: "John Doe",
  phone: "+250782484464",
  email: "john.doe@example.com",
  type: CustomerType.INDIVIDUAL,
  address: {
    country: "Rwanda",
    province: "Kigali",
    district: "Nyarugenge",
    sector: "Nyamirambo",
    cell: "Nyamirambo",
    village: "Nyamirambo",
    streetAddress: "101 Main St"
  }
};

const mockCompanyCustomer: Customer = {
  id: "CUST-002",
  companyId: "COMP-001",
  name: "Tech Solutions Inc.",
  tin: "123456789",
  phone: "+250782484464",
  email: "contact@techsolutions.com",
  type: CustomerType.COMPANY,
  address: {
    country: "Rwanda",
    province: "Kigali",
    district: "Gasabo",
    sector: "Remera",
    cell: "Remera",
    village: "Remera",
    streetAddress: "456 Business Ave"
  }
};

const mockCustomerNoAddress: Customer = {
  id: "CUST-003",
  companyId: "COMP-001",
  name: "Jane Smith",
  phone: "+250782484465",
  type: CustomerType.INDIVIDUAL
};

describe("EditCustomerModal", () => {
  const theme = createTheme();
  const mockOnClose = jest.fn();

  const renderModal = (
    customer = mockIndividualCustomer,
    open = true,
    onClose = mockOnClose
  ) => {
    const store = createMockStore();
    return render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <EditCustomerModal
            open={open}
            onClose={onClose}
            customer={customer}
          />
        </ThemeProvider>
      </Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUpdateCustomer.mockResolvedValue({});
    mockUpdatePending = false;
    mockValidatePhoneWithCountrySelection.mockReturnValue(true);
    mockValidatePhoneUtil.mockReturnValue(true);
    mockIsValidPhoneNumberForCountry.mockReturnValue(true);
    mockGetDefaultCountryCode.mockReturnValue("RW");
    mockCombinePhoneNumber.mockImplementation(
      (countryCode: string, phone: string) => {
        const codes: Record<string, string> = {
          RW: "+250",
          US: "+1",
          UK: "+44"
        };
        return `${codes[countryCode] || codes.RW}${phone}`;
      }
    );
  });

  describe("Rendering", () => {
    it("renders modal with form when open", () => {
      renderModal();

      expect(
        screen.getByRole("heading", { name: "Edit Customer" })
      ).toBeInTheDocument();
      expect(screen.getByLabelText("Name")).toBeInTheDocument();
      expect(screen.getByLabelText("Customer Type")).toBeInTheDocument();
      expect(screen.getByLabelText("Phone Number")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
    });

    it("does not render modal when open is false", () => {
      renderModal(mockIndividualCustomer, false);

      expect(
        screen.queryByRole("heading", { name: "Edit Customer" })
      ).not.toBeInTheDocument();
    });

    it("populates form with customer data", () => {
      renderModal();

      expect(screen.getByLabelText("Name")).toHaveValue("John Doe");

      // For Select component, check the hidden input value
      const customerTypeInput = screen.getByRole("combobox", {
        name: "Customer Type"
      });
      expect(customerTypeInput).toBeInTheDocument();

      expect(screen.getByLabelText("Phone Number")).toHaveValue("782484464");
      expect(screen.getByLabelText("Email")).toHaveValue(
        "john.doe@example.com"
      );
    });

    it("populates form with company customer data including TIN", () => {
      renderModal(mockCompanyCustomer);

      expect(screen.getByLabelText("Name")).toHaveValue("Tech Solutions Inc.");

      // Check that customer type is set and TIN field is visible
      expect(
        screen.getByLabelText("TIN (Tax Identification Number)")
      ).toBeInTheDocument();
      expect(
        screen.getByLabelText("TIN (Tax Identification Number)")
      ).toHaveValue("123456789");
      expect(screen.getByLabelText("Phone Number")).toHaveValue("782484464");
      expect(screen.getByLabelText("Email")).toHaveValue(
        "contact@techsolutions.com"
      );
    });

    it("extracts phone country code correctly from full phone number", () => {
      renderModal();

      const codeSelect = screen.getByLabelText("Code");
      expect(codeSelect).toHaveTextContent("🇷🇼 +250");
    });

    it("handles phone number with different country code", () => {
      const customerWithUSPhone: Customer = {
        ...mockIndividualCustomer,
        phone: "+15551234567"
      };
      renderModal(customerWithUSPhone);

      const codeSelect = screen.getByLabelText("Code");
      expect(codeSelect).toHaveTextContent("🇺🇸 +1");
      expect(screen.getByLabelText("Phone Number")).toHaveValue("5551234567");
    });

    it("shows TIN field for COMPANY customer type", () => {
      renderModal(mockCompanyCustomer);

      expect(
        screen.getByLabelText("TIN (Tax Identification Number)")
      ).toBeInTheDocument();
    });

    it("does not show TIN field for INDIVIDUAL customer type", () => {
      renderModal();

      expect(
        screen.queryByLabelText("TIN (Tax Identification Number)")
      ).not.toBeInTheDocument();
    });

    it("renders action buttons", () => {
      renderModal();

      expect(
        screen.getByRole("button", { name: "Save Changes" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Cancel" })
      ).toBeInTheDocument();
    });

    it("handles customer with no address", () => {
      renderModal(mockCustomerNoAddress);

      expect(screen.getByLabelText("Name")).toHaveValue("Jane Smith");
      expect(screen.getByTestId("address-form")).toBeInTheDocument();
    });

    it("handles customer with no email", () => {
      const customerNoEmail: Customer = {
        ...mockIndividualCustomer,
        email: undefined
      };
      renderModal(customerNoEmail);

      expect(screen.getByLabelText("Email")).toHaveValue("");
    });
  });

  describe("Form Interaction", () => {
    it("allows editing name field", async () => {
      const user = userEvent.setup();
      renderModal();

      const nameInput = screen.getByLabelText("Name");
      await user.clear(nameInput);
      await user.type(nameInput, "Jane Doe");

      expect(nameInput).toHaveValue("Jane Doe");
    });

    it("allows editing phone field", async () => {
      const user = userEvent.setup();
      renderModal();

      const phoneInput = screen.getByLabelText("Phone Number");
      await user.clear(phoneInput);
      await user.type(phoneInput, "788888888");

      expect(phoneInput).toHaveValue("788888888");
    });

    it("allows editing email field", async () => {
      const user = userEvent.setup();
      renderModal();

      const emailInput = screen.getByLabelText("Email");
      await user.clear(emailInput);
      await user.type(emailInput, "newemail@example.com");

      expect(emailInput).toHaveValue("newemail@example.com");
    });

    it("allows changing customer type from INDIVIDUAL to COMPANY", async () => {
      renderModal();

      const customerTypeSelect = screen.getByLabelText("Customer Type");

      // Use fireEvent for select dropdown
      fireEvent.mouseDown(customerTypeSelect);

      // Wait for the menu to open and find the option
      await waitFor(() => {
        // The stringFormatter returns the same value, so look for either text
        const options = screen.queryAllByRole("option");
        expect(options.length).toBeGreaterThan(0);
      });

      // Find and click the COMPANY option (second option)
      const options = screen.getAllByRole("option");
      const companyOption = options.find(
        (option) => option.getAttribute("data-value") === CustomerType.COMPANY
      );

      if (companyOption) {
        fireEvent.click(companyOption);
      }

      await waitFor(() => {
        expect(
          screen.getByLabelText("TIN (Tax Identification Number)")
        ).toBeInTheDocument();
      });
    });

    it("allows changing country code", async () => {
      const user = userEvent.setup();
      renderModal();

      const codeSelect = screen.getByLabelText("Code");
      await user.click(codeSelect);

      const usOption = screen.getByText(/🇺🇸 \+1/);
      await user.click(usOption);

      await waitFor(() => {
        expect(codeSelect).toHaveTextContent("🇺🇸 +1");
      });
    });

    it("allows editing TIN field for COMPANY customer", async () => {
      const user = userEvent.setup();
      renderModal(mockCompanyCustomer);

      const tinInput = screen.getByLabelText("TIN (Tax Identification Number)");
      await user.clear(tinInput);
      await user.type(tinInput, "987654321");

      expect(tinInput).toHaveValue("987654321");
    });
  });

  describe("Form Validation", () => {
    it("shows error when name is empty and form is submitted", async () => {
      const user = userEvent.setup();
      renderModal();

      const nameInput = screen.getByLabelText("Name");
      await user.clear(nameInput);

      const submitButton = screen.getByRole("button", { name: "Save Changes" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("Name is required")).toBeInTheDocument();
      });
    });

    it("shows error when phone and email are both empty", async () => {
      const user = userEvent.setup();
      renderModal();

      const phoneInput = screen.getByLabelText("Phone Number");
      await user.clear(phoneInput);

      const emailInput = screen.getByLabelText("Email");
      await user.clear(emailInput);

      const submitButton = screen.getByRole("button", { name: "Save Changes" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText("Provide a phone number or an email address")
        ).toBeInTheDocument();
      });
    });

    it("shows error when TIN is empty for COMPANY type", async () => {
      const user = userEvent.setup();
      renderModal(mockCompanyCustomer);

      const tinInput = screen.getByLabelText("TIN (Tax Identification Number)");
      await user.clear(tinInput);

      const submitButton = screen.getByRole("button", { name: "Save Changes" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText("TIN is required for companies")
        ).toBeInTheDocument();
      });
    });

    it("shows error for invalid email format", async () => {
      const user = userEvent.setup();
      renderModal();

      const emailInput = screen.getByLabelText("Email");
      await user.clear(emailInput);
      await user.type(emailInput, "invalid-email");
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText("Invalid email format")).toBeInTheDocument();
      });
    });
  });

  describe("Form Submission", () => {
    it("successfully updates INDIVIDUAL customer with modified data", async () => {
      const user = userEvent.setup();
      renderModal();

      const nameInput = screen.getByLabelText("Name");
      await user.clear(nameInput);
      await user.type(nameInput, "Jane Doe Updated");

      const emailInput = screen.getByLabelText("Email");
      await user.clear(emailInput);
      await user.type(emailInput, "updated@example.com");

      await waitFor(() => {
        expect(nameInput).toHaveValue("Jane Doe Updated");
        expect(emailInput).toHaveValue("updated@example.com");
      });

      const submitButton = screen.getByRole("button", { name: "Save Changes" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateCustomer).toHaveBeenCalledWith({
          companyId: "COMP-001",
          customerId: "CUST-001",
          updates: expect.objectContaining({
            name: "Jane Doe Updated",
            email: "updated@example.com",
            phone: "+250782484464",
            type: CustomerType.INDIVIDUAL
          })
        });
      });
    });

    it("successfully updates COMPANY customer including TIN", async () => {
      const user = userEvent.setup({ delay: 10 });
      renderModal(mockCompanyCustomer);

      const nameInput = screen.getByLabelText("Name");
      await user.clear(nameInput);
      await user.type(nameInput, "Tech Solutions Updated");

      const tinInput = screen.getByLabelText("TIN (Tax Identification Number)");
      await user.clear(tinInput);
      await user.type(tinInput, "999888777");

      await waitFor(() => {
        expect(nameInput).toHaveValue("Tech Solutions Updated");
        expect(tinInput).toHaveValue("999888777");
      });

      const submitButton = screen.getByRole("button", { name: "Save Changes" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateCustomer).toHaveBeenCalled();
      });

      const callArgs = mockUpdateCustomer.mock.calls[0][0];
      expect(callArgs).toMatchObject({
        companyId: "COMP-001",
        customerId: "CUST-002",
        updates: expect.objectContaining({
          name: "Tech Solutions Updated",
          tin: "999888777",
          type: CustomerType.COMPANY
        })
      });
    });

    it("combines phone number with country code on update", async () => {
      const user = userEvent.setup();
      renderModal();

      const codeSelect = screen.getByLabelText("Code");
      await user.click(codeSelect);
      const usOption = screen.getByText(/🇺🇸 \+1/);
      await user.click(usOption);

      const phoneInput = screen.getByLabelText("Phone Number");
      await user.clear(phoneInput);
      await user.type(phoneInput, "5551234567");

      await waitFor(() => {
        expect(phoneInput).toHaveValue("5551234567");
      });

      const submitButton = screen.getByRole("button", { name: "Save Changes" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateCustomer).toHaveBeenCalled();
      });

      const callArgs = mockUpdateCustomer.mock.calls[0][0];
      expect(callArgs.updates.phone).toBe("+15551234567");
    });

    it("calls onClose after successful update", async () => {
      const user = userEvent.setup();
      renderModal();

      const nameInput = screen.getByLabelText("Name");
      await user.clear(nameInput);
      await user.type(nameInput, "Updated Name");

      await waitFor(() => {
        expect(nameInput).toHaveValue("Updated Name");
      });

      const submitButton = screen.getByRole("button", { name: "Save Changes" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it("does not include phoneCountryCode or companyId in updates payload", async () => {
      const user = userEvent.setup();
      renderModal();

      const nameInput = screen.getByLabelText("Name");
      await user.clear(nameInput);
      await user.type(nameInput, "Updated Name");

      await waitFor(() => {
        expect(nameInput).toHaveValue("Updated Name");
      });

      const submitButton = screen.getByRole("button", { name: "Save Changes" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateCustomer).toHaveBeenCalled();
      });

      const callArgs = mockUpdateCustomer.mock.calls[0][0];
      expect(callArgs.updates).not.toHaveProperty("phoneCountryCode");
      expect(callArgs.updates).not.toHaveProperty("companyId");
    });

    it("handles update error gracefully", async () => {
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
      mockUpdateCustomer.mockRejectedValue(new Error("Update failed"));

      const user = userEvent.setup();
      renderModal();

      const nameInput = screen.getByLabelText("Name");
      await user.clear(nameInput);
      await user.type(nameInput, "Updated Name");

      await waitFor(() => {
        expect(nameInput).toHaveValue("Updated Name");
      });

      const submitButton = screen.getByRole("button", { name: "Save Changes" });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockUpdateCustomer).toHaveBeenCalled();
      });

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          "Failed to update customer:",
          expect.any(Error)
        );
      });

      consoleErrorSpy.mockRestore();
    });
  });

  describe("Modal Actions", () => {
    it("calls onClose when close icon is clicked", () => {
      renderModal();

      const closeIcon = screen.getByTestId("CloseIcon").closest("button");
      if (closeIcon) {
        fireEvent.click(closeIcon);
      }

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when Cancel button is clicked", () => {
      renderModal();

      const cancelButton = screen.getByRole("button", { name: "Cancel" });
      fireEvent.click(cancelButton);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("Loading States", () => {
    it("disables all form fields when updating", () => {
      mockUpdatePending = true;
      renderModal();

      expect(screen.getByLabelText("Name")).toBeDisabled();

      const customerTypeSelect = screen.getByLabelText("Customer Type");
      expect(
        customerTypeSelect.getAttribute("aria-disabled") === "true" ||
          customerTypeSelect.classList.contains("Mui-disabled")
      ).toBe(true);

      const codeSelect = screen.getByLabelText("Code");
      expect(
        codeSelect.getAttribute("aria-disabled") === "true" ||
          codeSelect.classList.contains("Mui-disabled")
      ).toBe(true);

      expect(screen.getByLabelText("Phone Number")).toBeDisabled();
      expect(screen.getByLabelText("Email")).toBeDisabled();
      expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();

      mockUpdatePending = false;
    });

    it("shows loading state on submit button", () => {
      mockUpdatePending = true;
      renderModal();

      const submitButton = screen.getByRole("button", { name: "Save Changes" });
      expect(submitButton).toHaveClass("MuiButton-loading");
      expect(submitButton).toBeDisabled();

      mockUpdatePending = false;
    });

    it("enables form fields when not updating", () => {
      renderModal();

      expect(screen.getByLabelText("Name")).not.toBeDisabled();
      expect(screen.getByLabelText("Phone Number")).not.toBeDisabled();
      expect(screen.getByLabelText("Email")).not.toBeDisabled();
    });
  });

  describe("Form Reset on Modal Open", () => {
    it("resets form with customer data when modal opens", async () => {
      const { rerender } = renderModal(mockIndividualCustomer, false);

      // Modal is closed, form should not be visible
      expect(
        screen.queryByRole("heading", { name: "Edit Customer" })
      ).not.toBeInTheDocument();

      // Open modal with same customer
      const store = createMockStore();
      rerender(
        <Provider store={store}>
          <ThemeProvider theme={theme}>
            <EditCustomerModal
              open={true}
              onClose={mockOnClose}
              customer={mockIndividualCustomer}
            />
          </ThemeProvider>
        </Provider>
      );

      await waitFor(() => {
        expect(screen.getByLabelText("Name")).toHaveValue("John Doe");
        expect(screen.getByLabelText("Phone Number")).toHaveValue("782484464");
      });
    });

    it("resets form with new customer data when customer changes", async () => {
      const { rerender } = renderModal(mockIndividualCustomer);

      expect(screen.getByLabelText("Name")).toHaveValue("John Doe");

      // Change to company customer
      const store = createMockStore();
      rerender(
        <Provider store={store}>
          <ThemeProvider theme={theme}>
            <EditCustomerModal
              open={true}
              onClose={mockOnClose}
              customer={mockCompanyCustomer}
            />
          </ThemeProvider>
        </Provider>
      );

      await waitFor(() => {
        expect(screen.getByLabelText("Name")).toHaveValue(
          "Tech Solutions Inc."
        );
        expect(
          screen.getByLabelText("TIN (Tax Identification Number)")
        ).toBeInTheDocument();
      });
    });
  });

  describe("Address Form Integration", () => {
    it("renders AddressForm component", () => {
      renderModal();

      expect(screen.getByTestId("address-form")).toBeInTheDocument();
    });

    it("displays Address section header", () => {
      renderModal();

      expect(screen.getByText("Address")).toBeInTheDocument();
    });
  });

  describe("Phone Number Extraction", () => {
    it("correctly extracts phone components from Rwanda number", () => {
      const customer: Customer = {
        ...mockIndividualCustomer,
        phone: "+250788888888"
      };
      renderModal(customer);

      const codeSelect = screen.getByLabelText("Code");
      expect(codeSelect).toHaveTextContent("🇷🇼 +250");
      expect(screen.getByLabelText("Phone Number")).toHaveValue("788888888");
    });

    it("correctly extracts phone components from US number", () => {
      const customer: Customer = {
        ...mockIndividualCustomer,
        phone: "+15551234567"
      };
      renderModal(customer);

      const codeSelect = screen.getByLabelText("Code");
      expect(codeSelect).toHaveTextContent("🇺🇸 +1");
      expect(screen.getByLabelText("Phone Number")).toHaveValue("5551234567");
    });

    it("handles phone number without country code", () => {
      const customer: Customer = {
        ...mockIndividualCustomer,
        phone: "788888888"
      };
      renderModal(customer);

      // Should default to first country code (RW)
      expect(screen.getByLabelText("Phone Number")).toHaveValue("788888888");
    });

    it("handles empty phone number", () => {
      const customer: Customer = {
        ...mockIndividualCustomer,
        phone: ""
      };
      renderModal(customer);

      expect(screen.getByLabelText("Phone Number")).toHaveValue("");
    });
  });
});
