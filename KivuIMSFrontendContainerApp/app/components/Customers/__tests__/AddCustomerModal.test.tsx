import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import userEvent from "@testing-library/user-event";
import AddCustomerModal from "../AddCustomerModal";
import { CustomerType } from "../enums/customerType";

// Mock the PhoneCountryCodeMap and combinePhoneNumber
const mockCombinePhoneNumber = jest.fn((countryCode: string, phone: string) => {
  const codes: Record<string, string> = {
    RW: "+250",
    US: "+1",
    UK: "+44"
  };
  return `${codes[countryCode] || codes.RW}${phone}`;
});

// Mock phone validator
const mockValidatePhoneWithCountrySelection = jest.fn(() => true);
const mockIsValidPhoneNumberForCountry = jest.fn(() => true);
const mockGetDefaultCountryCode = jest.fn(() => "RW");
const mockValidatePhoneUtil = jest.fn(() => true);

jest.mock("@kivunova/kivufrontendcommon", () => {
  class HandledGraphQLMutationError extends Error {
    readonly apiCode?: string;

    constructor(message: string, apiCode?: string) {
      super(message);
      this.name = "HandledGraphQLMutationError";
      this.apiCode = apiCode;
    }
  }

  return {
    Address:
      {} as unknown as typeof import("@kivunova/kivufrontendcommon").Address,
    BRAND_COLOR: "#6f49c9",
    BRAND_HOVER: "#5a3ba8",
    HandledGraphQLMutationError,
    translateCustomerCreateConflict: () => null,
    PhoneCountryCodeMap: {
      RW: { code: "+250", flag: "🇷🇼", name: "Rwanda" },
      US: { code: "+1", flag: "🇺🇸", name: "United States" },
      UK: { code: "+44", flag: "🇬🇧", name: "United Kingdom" }
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    combinePhoneNumber: (...args: any[]) => mockCombinePhoneNumber(...args),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    validatePhoneWithCountrySelection: (...args: any[]) =>
      mockValidatePhoneWithCountrySelection(...args),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    isValidPhoneNumberForCountry: (...args: any[]) =>
      mockIsValidPhoneNumberForCountry(...args),
    getDefaultCountryCode: () => mockGetDefaultCountryCode(),
    // Translation hook – returns identity function matching t("key", "fallback") usage
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    }),
    // i18n context – provide language/defaultLang so useContext(KivuI18nContext) works
    KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
    captureSentryException: jest.fn()
  };
});

// Mock hooks
const mockCreateCustomer = jest.fn();
let mockCreatePending = false;

jest.mock("../../../hooks/api/useCustomer", () => ({
  useCreateCustomer: () => ({
    mutateAsync: mockCreateCustomer,
    isPending: mockCreatePending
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
      store: () => ({
        storeList: [],
        storeUsers: [],
        storeSuppliers: []
      })
    }
  });
};

describe("AddCustomerModal", () => {
  const theme = createTheme();
  const mockOnClose = jest.fn();

  const renderModal = (open = true, onClose = mockOnClose) => {
    const store = createMockStore();
    return render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <AddCustomerModal open={open} onClose={onClose} />
        </ThemeProvider>
      </Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockCreateCustomer.mockResolvedValue({});
    mockCreatePending = false;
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
        screen.getByRole("heading", { name: "Add Customer" })
      ).toBeInTheDocument();
      expect(screen.getByLabelText("Name")).toBeInTheDocument();
      expect(screen.getByLabelText("Customer Type")).toBeInTheDocument();
      expect(screen.getByLabelText("Phone Number")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
    });

    it("does not render modal when open is false", () => {
      renderModal(false);

      expect(
        screen.queryByRole("heading", { name: "Add Customer" })
      ).not.toBeInTheDocument();
    });

    it("renders all form fields with correct labels", () => {
      renderModal();

      expect(screen.getByLabelText("Name")).toBeInTheDocument();
      expect(screen.getByLabelText("Customer Type")).toBeInTheDocument();
      expect(screen.getByLabelText("Code")).toBeInTheDocument();
      expect(screen.getByLabelText("Phone Number")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
      expect(screen.getByTestId("address-form")).toBeInTheDocument();
    });

    it("renders Customer Type dropdown with both options", () => {
      renderModal();

      const customerTypeSelect = screen.getByLabelText("Customer Type");
      fireEvent.mouseDown(customerTypeSelect);

      // Use getAllByText since INDIVIDUAL appears both in the select and in the menu
      const individualOptions = screen.getAllByText("INDIVIDUAL");
      expect(individualOptions.length).toBeGreaterThan(0);

      expect(screen.getByText("COMPANY")).toBeInTheDocument();
    });

    it("does not show TIN field for INDIVIDUAL customer type by default", () => {
      renderModal();

      expect(
        screen.queryByLabelText("TIN (Tax Identification Number)")
      ).not.toBeInTheDocument();
    });

    it("shows TIN field when COMPANY customer type is selected", async () => {
      renderModal();

      const customerTypeSelect = screen.getByLabelText("Customer Type");
      fireEvent.mouseDown(customerTypeSelect);

      const companyOption = screen.getByText("COMPANY");
      fireEvent.click(companyOption);

      await waitFor(() => {
        expect(
          screen.getByLabelText("TIN (Tax Identification Number)")
        ).toBeInTheDocument();
      });
    });

    it("renders country code selector with default value", () => {
      renderModal();

      const codeSelect = screen.getByLabelText("Code");
      // Check that it displays the default country code (Rwanda)
      expect(codeSelect).toHaveTextContent("🇷🇼 +250");
    });

    it("renders action buttons", () => {
      renderModal();

      expect(
        screen.getByRole("button", { name: "Create Customer" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Cancel" })
      ).toBeInTheDocument();
    });
  });

  describe("Form Interaction", () => {
    it("allows typing in name field", async () => {
      const user = userEvent.setup();
      renderModal();

      const nameInput = screen.getByLabelText("Name");
      await user.type(nameInput, "John Doe");

      expect(nameInput).toHaveValue("John Doe");
    });

    it("allows typing in phone field", async () => {
      const user = userEvent.setup();
      renderModal();

      const phoneInput = screen.getByLabelText("Phone Number");
      await user.type(phoneInput, "782484464");

      expect(phoneInput).toHaveValue("782484464");
    });

    it("allows typing in email field", async () => {
      const user = userEvent.setup();
      renderModal();

      const emailInput = screen.getByLabelText("Email");
      await user.type(emailInput, "john@example.com");

      expect(emailInput).toHaveValue("john@example.com");
    });

    it("allows changing customer type", async () => {
      renderModal();

      const customerTypeSelect = screen.getByLabelText("Customer Type");
      fireEvent.mouseDown(customerTypeSelect);

      const companyOption = screen.getByText("COMPANY");
      fireEvent.click(companyOption);

      await waitFor(() => {
        expect(customerTypeSelect).toHaveTextContent("COMPANY");
      });
    });

    it("allows changing country code", async () => {
      renderModal();

      const codeSelect = screen.getByLabelText("Code");
      fireEvent.mouseDown(codeSelect);

      // Find and click US option
      const usOption = screen.getByText(/🇺🇸 \+1/);
      fireEvent.click(usOption);

      await waitFor(() => {
        expect(codeSelect).toHaveTextContent("🇺🇸 +1");
      });
    });

    it("allows typing in TIN field when customer type is COMPANY", async () => {
      const user = userEvent.setup();
      renderModal();

      // Change to COMPANY type
      const customerTypeSelect = screen.getByLabelText("Customer Type");
      fireEvent.mouseDown(customerTypeSelect);
      const companyOption = screen.getByText("COMPANY");
      fireEvent.click(companyOption);

      await waitFor(() => {
        expect(
          screen.getByLabelText("TIN (Tax Identification Number)")
        ).toBeInTheDocument();
      });

      const tinInput = screen.getByLabelText("TIN (Tax Identification Number)");
      await user.type(tinInput, "123456789");

      expect(tinInput).toHaveValue("123456789");
    });
  });

  describe("Form Validation", () => {
    it("shows error when name is empty and form is submitted", async () => {
      renderModal();

      const submitButton = screen.getByRole("button", {
        name: "Create Customer"
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(screen.getByText("Name is required")).toBeInTheDocument();
      });
    });

    it("shows error when phone and email are both empty", async () => {
      const user = userEvent.setup();
      renderModal();

      // Fill name
      const nameInput = screen.getByLabelText("Name");
      await user.type(nameInput, "John Doe");

      const submitButton = screen.getByRole("button", {
        name: "Create Customer"
      });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(
          screen.getByText("Provide a phone number or an email address")
        ).toBeInTheDocument();
      });
    });

    it("shows error when TIN is empty for COMPANY type", async () => {
      const user = userEvent.setup();
      renderModal();

      // Fill name
      const nameInput = screen.getByLabelText("Name");
      await user.type(nameInput, "Tech Corp");

      // Change to COMPANY type
      const customerTypeSelect = screen.getByLabelText("Customer Type");
      fireEvent.mouseDown(customerTypeSelect);
      const companyOption = screen.getByText("COMPANY");
      fireEvent.click(companyOption);

      await waitFor(() => {
        expect(
          screen.getByLabelText("TIN (Tax Identification Number)")
        ).toBeInTheDocument();
      });

      // Fill phone
      const phoneInput = screen.getByLabelText("Phone Number");
      await user.type(phoneInput, "782484464");

      const submitButton = screen.getByRole("button", {
        name: "Create Customer"
      });
      fireEvent.click(submitButton);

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
      await user.type(emailInput, "invalid-email");
      await user.tab(); // Trigger validation

      await waitFor(() => {
        expect(screen.getByText("Invalid email format")).toBeInTheDocument();
      });
    });
  });

  describe("Form Submission", () => {
    it("successfully submits form with valid INDIVIDUAL customer data", async () => {
      const user = userEvent.setup();
      renderModal();

      // Fill form
      const nameInput = screen.getByLabelText("Name");
      const phoneInput = screen.getByLabelText("Phone Number");
      const emailInput = screen.getByLabelText("Email");

      await user.type(nameInput, "John Doe");
      await user.type(phoneInput, "782484464");
      await user.type(emailInput, "john@example.com");

      // Wait for validation to complete
      await waitFor(() => {
        expect(nameInput).toHaveValue("John Doe");
        expect(phoneInput).toHaveValue("782484464");
      });

      const submitButton = screen.getByRole("button", {
        name: "Create Customer"
      });

      await user.click(submitButton);

      await waitFor(() => {
        expect(mockCreateCustomer).toHaveBeenCalledWith(
          expect.objectContaining({
            companyId: "COMP-001",
            name: "John Doe",
            phone: "+250782484464",
            email: "john@example.com",
            type: CustomerType.INDIVIDUAL
          })
        );
      });
    });

    it("successfully submits form with valid COMPANY customer data", async () => {
      const user = userEvent.setup({ delay: 10 });
      renderModal();

      // Fill name first
      const nameInput = screen.getByLabelText("Name");
      await user.type(nameInput, "Tech Solutions Inc.");

      // Change to COMPANY type
      const customerTypeSelect = screen.getByLabelText("Customer Type");
      await user.click(customerTypeSelect);

      const companyOption = screen.getByText("COMPANY");
      await user.click(companyOption);

      await waitFor(() => {
        expect(
          screen.getByLabelText("TIN (Tax Identification Number)")
        ).toBeInTheDocument();
      });

      const tinInput = screen.getByLabelText("TIN (Tax Identification Number)");
      await user.type(tinInput, "123456789");

      const phoneInput = screen.getByLabelText("Phone Number");
      await user.type(phoneInput, "782484464");

      const emailInput = screen.getByLabelText("Email");
      await user.type(emailInput, "contact@tech.com");

      // Wait for all values to be set
      await waitFor(() => {
        expect(nameInput).toHaveValue("Tech Solutions Inc.");
        expect(tinInput).toHaveValue("123456789");
        expect(phoneInput).toHaveValue("782484464");
        expect(emailInput).toHaveValue("contact@tech.com");
      });

      const submitButton = screen.getByRole("button", {
        name: "Create Customer"
      });

      await user.click(submitButton);

      await waitFor(
        () => {
          expect(mockCreateCustomer).toHaveBeenCalled();
        },
        { timeout: 3000 }
      );

      // The component sends a flat payload — no nested "customer" wrapper
      const callArgs = mockCreateCustomer.mock.calls[0][0];
      expect(callArgs).toMatchObject({
        companyId: "COMP-001",
        name: "Tech Solutions Inc.",
        tin: "123456789",
        email: "contact@tech.com",
        type: CustomerType.COMPANY
      });
      expect(callArgs.phone).toBe("+250782484464");
    });

    it("combines phone number with selected country code", async () => {
      const user = userEvent.setup();
      renderModal();

      // Fill form
      await user.type(screen.getByLabelText("Name"), "John Doe");

      // Change country code to US
      const codeSelect = screen.getByLabelText("Code");
      await user.click(codeSelect);
      const usOption = screen.getByText(/🇺🇸 \+1/);
      await user.click(usOption);

      await user.type(screen.getByLabelText("Phone Number"), "5551234567");

      // Wait for form to be filled
      await waitFor(() => {
        expect(screen.getByLabelText("Name")).toHaveValue("John Doe");
        expect(screen.getByLabelText("Phone Number")).toHaveValue("5551234567");
      });

      const submitButton = screen.getByRole("button", {
        name: "Create Customer"
      });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockCreateCustomer).toHaveBeenCalledWith(
          expect.objectContaining({
            phone: "+15551234567"
          })
        );
      });
    });

    it("calls onClose after successful submission", async () => {
      const user = userEvent.setup();
      renderModal();

      // Fill minimal required fields
      await user.type(screen.getByLabelText("Name"), "John Doe");
      await user.type(screen.getByLabelText("Phone Number"), "782484464");

      // Wait for form to be filled
      await waitFor(() => {
        expect(screen.getByLabelText("Name")).toHaveValue("John Doe");
        expect(screen.getByLabelText("Phone Number")).toHaveValue("782484464");
      });

      const submitButton = screen.getByRole("button", {
        name: "Create Customer"
      });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it("does not include phoneCountryCode in submission payload", async () => {
      const user = userEvent.setup();
      renderModal();

      await user.type(screen.getByLabelText("Name"), "John Doe");
      await user.type(screen.getByLabelText("Phone Number"), "782484464");

      // Wait for form to be filled
      await waitFor(() => {
        expect(screen.getByLabelText("Name")).toHaveValue("John Doe");
        expect(screen.getByLabelText("Phone Number")).toHaveValue("782484464");
      });

      const submitButton = screen.getByRole("button", {
        name: "Create Customer"
      });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockCreateCustomer).toHaveBeenCalled();
      });

      // The component spreads the payload flat — phoneCountryCode must not appear
      const callArgs = mockCreateCustomer.mock.calls[0][0];
      expect(callArgs).not.toHaveProperty("phoneCountryCode");
    });

    it("handles submission error gracefully", async () => {
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
      mockCreateCustomer.mockRejectedValue(new Error("API Error"));

      const user = userEvent.setup();
      renderModal();

      // Fill form with valid data
      await user.type(screen.getByLabelText("Name"), "John Doe");
      await user.type(screen.getByLabelText("Phone Number"), "782484464");

      // Wait for form to be filled
      await waitFor(() => {
        expect(screen.getByLabelText("Name")).toHaveValue("John Doe");
        expect(screen.getByLabelText("Phone Number")).toHaveValue("782484464");
      });

      const submitButton = screen.getByRole("button", {
        name: "Create Customer"
      });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockCreateCustomer).toHaveBeenCalled();
      });

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          "Failed to create customer:",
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

    it("calls onClose after successful submission", async () => {
      const user = userEvent.setup();
      renderModal();

      // Fill and submit form
      await user.type(screen.getByLabelText("Name"), "John Doe");
      await user.type(screen.getByLabelText("Phone Number"), "782484464");

      // Wait for form to be filled
      await waitFor(() => {
        expect(screen.getByLabelText("Name")).toHaveValue("John Doe");
        expect(screen.getByLabelText("Phone Number")).toHaveValue("782484464");
      });

      // Clear any previous calls
      mockOnClose.mockClear();

      const submitButton = screen.getByRole("button", {
        name: "Create Customer"
      });
      await user.click(submitButton);

      // onClose should be called after successful submission
      await waitFor(() => {
        expect(mockCreateCustomer).toHaveBeenCalled();
      });

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe("Loading States", () => {
    it("disables all form fields when submitting", async () => {
      mockCreatePending = true;
      renderModal();

      expect(screen.getByLabelText("Name")).toBeDisabled();

      // For Select components, check for aria-disabled or the disabled class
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

      mockCreatePending = false;
    });

    it("shows loading state on submit button", async () => {
      mockCreatePending = true;
      renderModal();

      const submitButton = screen.getByRole("button", {
        name: "Create Customer"
      });
      expect(submitButton).toHaveClass("MuiButton-loading");
      expect(submitButton).toBeDisabled();

      mockCreatePending = false;
    });

    it("enables form fields when not submitting", () => {
      renderModal();

      expect(screen.getByLabelText("Name")).not.toBeDisabled();
      expect(screen.getByLabelText("Customer Type")).not.toBeDisabled();
      expect(screen.getByLabelText("Code")).not.toBeDisabled();
      expect(screen.getByLabelText("Phone Number")).not.toBeDisabled();
      expect(screen.getByLabelText("Email")).not.toBeDisabled();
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

  describe("Default Values", () => {
    it("initializes form with default values", () => {
      renderModal();

      expect(screen.getByLabelText("Name")).toHaveValue("");
      expect(screen.getByLabelText("Customer Type")).toHaveTextContent(
        "INDIVIDUAL"
      );
      // For Select component, check textContent instead of value
      const codeSelect = screen.getByLabelText("Code");
      expect(codeSelect).toHaveTextContent("🇷🇼 +250");
      expect(screen.getByLabelText("Phone Number")).toHaveValue("");
      expect(screen.getByLabelText("Email")).toHaveValue("");
    });

    it("initializes with companyId from Redux store", async () => {
      const user = userEvent.setup();
      renderModal();

      // Fill and submit form
      await user.type(screen.getByLabelText("Name"), "John Doe");
      await user.type(screen.getByLabelText("Phone Number"), "782484464");

      // Wait for form to be filled
      await waitFor(() => {
        expect(screen.getByLabelText("Name")).toHaveValue("John Doe");
        expect(screen.getByLabelText("Phone Number")).toHaveValue("782484464");
      });

      const submitButton = screen.getByRole("button", {
        name: "Create Customer"
      });
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockCreateCustomer).toHaveBeenCalled();
      });

      // Flat payload — companyId is a top-level field
      expect(mockCreateCustomer).toHaveBeenCalledWith(
        expect.objectContaining({
          companyId: "COMP-001"
        })
      );
    });
  });

  describe("Translations", () => {
    it("renders translated modal title", () => {
      renderModal();
      expect(
        screen.getByRole("heading", { name: "Add Customer" })
      ).toBeInTheDocument();
    });

    it("renders translated field labels", () => {
      renderModal();
      expect(screen.getByLabelText("Name")).toBeInTheDocument();
      expect(screen.getByLabelText("Customer Type")).toBeInTheDocument();
      expect(screen.getByLabelText("Code")).toBeInTheDocument();
      expect(screen.getByLabelText("Phone Number")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
    });

    it("renders translated button labels", () => {
      renderModal();
      expect(
        screen.getByRole("button", { name: "Create Customer" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Cancel" })
      ).toBeInTheDocument();
    });

    it("renders translated Address section header", () => {
      renderModal();
      expect(screen.getByText("Address")).toBeInTheDocument();
    });
  });
});
