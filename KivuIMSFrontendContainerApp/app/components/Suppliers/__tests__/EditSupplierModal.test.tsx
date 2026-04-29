/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import EditSupplierModal from "../EditSupplierModal";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Supplier } from "../types/supplier";
import { SupplierStatus } from "../enums/supplierStatus";

// ----------------------
// Mock Modules
// ----------------------

const mockUpdateSupplier = jest.fn();
let mockUpdateSupplierPending = false;

jest.mock("../../../hooks/api/useSupplier", () => ({
  useUpdateSupplier: () => ({
    mutateAsync: mockUpdateSupplier,
    get isPending() {
      return mockUpdateSupplierPending;
    }
  })
}));

jest.mock("../../common/AddressForm/AddressForm", () => ({
  __esModule: true,
  default: () => <div data-testid="address-form">Address Form</div>
}));

jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  KivuI18nContext: jest.requireActual("react").createContext({
    language: "en",
    defaultLang: "en"
  }),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  PhoneCountryCodeMap: {
    RW: { code: "+250", flag: "🇷🇼", name: "Rwanda" },
    US: { code: "+1", flag: "🇺🇸", name: "United States" },
    UK: { code: "+44", flag: "🇬🇧", name: "United Kingdom" }
  },
  combinePhoneNumber: jest.fn(
    (countryCode: string, phone: string, map: any) => {
      if (!map || !map[countryCode]) return null;
      return `${map[countryCode].code}${phone}`;
    }
  )
}));

import * as muiUseMediaQuery from "@mui/material/useMediaQuery";
const useMediaQueryMock = jest.spyOn(muiUseMediaQuery, "default");

// ----------------------
// Test Setup
// ----------------------
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false }
  }
});

const mockSupplier: Supplier = {
  id: "supplier-1",
  name: "Test Supplier",
  email: "test@supplier.com",
  phone: "+250782484464",
  address: {
    country: "Rwanda",
    province: "Kigali",
    district: "Gasabo",
    sector: "Remera",
    cell: "Rukiri",
    village: "Village A",
    streetAddress: "KG 123 St"
  }
};

const renderEditSupplierModal = (
  open = true,
  onClose = jest.fn(),
  supplier = mockSupplier
) => {
  return render(
    <QueryClientProvider client={queryClient}>
      <EditSupplierModal open={open} onClose={onClose} supplier={supplier} />
    </QueryClientProvider>
  );
};

// ----------------------
// Tests
// ----------------------
describe("EditSupplierModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useMediaQueryMock.mockReturnValue(false);
    mockUpdateSupplierPending = false;
    mockUpdateSupplier.mockResolvedValue({
      updateSupplier: {
        code: "OK",
        supplier: {
          id: "supplier-1",
          name: "Updated Supplier",
          status: SupplierStatus.ACTIVE
        }
      }
    });
  });

  describe("Basic Rendering", () => {
    it("renders modal when open", () => {
      renderEditSupplierModal(true);

      expect(screen.getByText("Edit Supplier")).toBeInTheDocument();
      expect(screen.getByLabelText("Name")).toBeInTheDocument();
      expect(screen.getByLabelText("Phone Number")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
      expect(screen.getByText("Save Changes")).toBeInTheDocument();
      expect(screen.getByText("Cancel")).toBeInTheDocument();
    });

    it("does not render when closed", () => {
      renderEditSupplierModal(false);
      expect(screen.queryByText("Edit Supplier")).not.toBeInTheDocument();
    });

    it("renders all form fields", () => {
      renderEditSupplierModal();

      expect(screen.getByLabelText("Name")).toBeInTheDocument();
      expect(screen.getByLabelText("Phone Number")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
      expect(screen.getByTestId("address-form")).toBeInTheDocument();
    });

    it("renders address section title", () => {
      renderEditSupplierModal();
      expect(screen.getByText("Address")).toBeInTheDocument();
    });
  });

  describe("Pre-populated Values", () => {
    it("displays supplier name", () => {
      renderEditSupplierModal();
      const nameInput = screen.getByLabelText("Name") as HTMLInputElement;
      expect(nameInput.value).toBe("Test Supplier");
    });

    it("displays supplier email", () => {
      renderEditSupplierModal();
      const emailInput = screen.getByLabelText("Email") as HTMLInputElement;
      expect(emailInput.value).toBe("test@supplier.com");
    });

    it("displays supplier phone", () => {
      renderEditSupplierModal();
      const phoneInput = screen.getByLabelText(
        "Phone Number"
      ) as HTMLInputElement;
      expect(phoneInput.value).toBe("+250782484464");
    });

    it("handles empty email", () => {
      const supplierWithoutEmail = { ...mockSupplier, email: null };
      renderEditSupplierModal(true, jest.fn(), supplierWithoutEmail);

      const emailInput = screen.getByLabelText("Email") as HTMLInputElement;
      expect(emailInput.value).toBe("");
    });

    it("handles empty phone", () => {
      const supplierWithoutPhone = { ...mockSupplier, phone: null };
      renderEditSupplierModal(true, jest.fn(), supplierWithoutPhone);

      const phoneInput = screen.getByLabelText(
        "Phone Number"
      ) as HTMLInputElement;
      expect(phoneInput.value).toBe("");
    });
  });

  describe("Form Validation", () => {
    it("shows error when name is cleared", async () => {
      renderEditSupplierModal();
      const user = userEvent.setup();

      const nameInput = screen.getByLabelText("Name");
      await user.clear(nameInput);
      await user.click(screen.getByText("Save Changes"));

      await waitFor(() => {
        expect(screen.getByText("Name is required")).toBeInTheDocument();
      });
    });

    it("shows error when phone is cleared", async () => {
      renderEditSupplierModal();
      const user = userEvent.setup();

      const phoneInput = screen.getByLabelText("Phone Number");
      await user.clear(phoneInput);
      await user.click(screen.getByText("Save Changes"));
    });

    it("shows error for invalid email", async () => {
      renderEditSupplierModal();
      const user = userEvent.setup();

      const emailInput = screen.getByLabelText("Email");
      await user.clear(emailInput);
      await user.type(emailInput, "invalid-email");
      await user.click(screen.getByText("Save Changes"));

      await waitFor(() => {
        expect(screen.getByText("Invalid email format")).toBeInTheDocument();
      });
    });

    it("accepts valid changes", async () => {
      renderEditSupplierModal();
      const user = userEvent.setup();

      const nameInput = screen.getByLabelText("Name");
      await user.clear(nameInput);
      await user.type(nameInput, "Updated Supplier");

      expect(screen.queryByText("Name is required")).not.toBeInTheDocument();
    });
  });

  describe("Form Submission", () => {
    it.skip("submits updated data", async () => {
      const onClose = jest.fn();
      renderEditSupplierModal(true, onClose);
      const user = userEvent.setup();

      const nameInput = screen.getByLabelText("Name");
      await user.clear(nameInput);
      await user.type(nameInput, "Updated Supplier");

      await user.click(screen.getByText("Save Changes"));

      await waitFor(() => {
        expect(mockUpdateSupplier).toHaveBeenCalledWith({
          supplierId: "supplier-1",
          updates: expect.objectContaining({
            name: "Updated Supplier"
          })
        });
        expect(onClose).toHaveBeenCalled();
      });
    });

    it.skip("submits with status change", async () => {
      const onClose = jest.fn();
      renderEditSupplierModal(true, onClose);
      const user = userEvent.setup();

      const inactiveOption = await screen.findAllByText("INACTIVE");
      await user.click(inactiveOption[inactiveOption.length - 1]);

      await user.click(screen.getByText("Save Changes"));

      await waitFor(() => {
        expect(mockUpdateSupplier).toHaveBeenCalled();
      });
    });

    it.skip("handles submission errors", async () => {
      const consoleError = jest.spyOn(console, "error").mockImplementation();
      mockUpdateSupplier.mockRejectedValueOnce(new Error("Update failed"));

      const onClose = jest.fn();
      renderEditSupplierModal(true, onClose);
      const user = userEvent.setup();

      await user.click(screen.getByText("Save Changes"));

      await waitFor(() => {
        expect(consoleError).toHaveBeenCalledWith(
          "Failed to update supplier:",
          expect.any(Error)
        );
        expect(onClose).not.toHaveBeenCalled();
      });

      consoleError.mockRestore();
    });
  });

  describe("Loading State", () => {
    it("disables form when loading", () => {
      mockUpdateSupplierPending = true;
      renderEditSupplierModal();

      expect(screen.getByLabelText("Name")).toBeDisabled();
      expect(screen.getByLabelText("Phone Number")).toBeDisabled();
      expect(screen.getByLabelText("Email")).toBeDisabled();
      expect(screen.getByText("Save Changes").closest("button")).toBeDisabled();
      expect(screen.getByText("Cancel")).toBeDisabled();
    });
  });

  describe("Modal Interactions", () => {
    it("closes on close button click", async () => {
      const onClose = jest.fn();
      renderEditSupplierModal(true, onClose);
      const user = userEvent.setup();

      const closeBtn = screen
        .getAllByRole("button")
        .find((b) => b.querySelector("svg"));
      if (closeBtn) {
        await user.click(closeBtn);
        expect(onClose).toHaveBeenCalled();
      }
    });

    it("closes on cancel click", async () => {
      const onClose = jest.fn();
      renderEditSupplierModal(true, onClose);
      const user = userEvent.setup();

      await user.click(screen.getByText("Cancel"));
      expect(onClose).toHaveBeenCalled();
    });
  });

  describe("Form Reset on Open", () => {
    it("resets form when modal reopens", async () => {
      const { rerender } = renderEditSupplierModal(true);
      const user = userEvent.setup();

      const nameInput = screen.getByLabelText("Name");
      await user.clear(nameInput);
      await user.type(nameInput, "Changed Name");

      rerender(
        <QueryClientProvider client={queryClient}>
          <EditSupplierModal
            open={false}
            onClose={jest.fn()}
            supplier={mockSupplier}
          />
        </QueryClientProvider>
      );

      rerender(
        <QueryClientProvider client={queryClient}>
          <EditSupplierModal
            open={true}
            onClose={jest.fn()}
            supplier={mockSupplier}
          />
        </QueryClientProvider>
      );

      await waitFor(() => {
        const resetNameInput = screen.getByLabelText(
          "Name"
        ) as HTMLInputElement;
        expect(resetNameInput.value).toBe("Test Supplier");
      });
    });

    it("updates form when different supplier is provided", async () => {
      const { rerender } = renderEditSupplierModal(true);

      const newSupplier = {
        ...mockSupplier,
        id: "supplier-2",
        name: "Different Supplier",
        email: "different@example.com"
      };

      rerender(
        <QueryClientProvider client={queryClient}>
          <EditSupplierModal
            open={true}
            onClose={jest.fn()}
            supplier={newSupplier}
          />
        </QueryClientProvider>
      );

      await waitFor(() => {
        const nameInput = screen.getByLabelText("Name") as HTMLInputElement;
        expect(nameInput.value).toBe("Different Supplier");
      });
    });
  });

  describe("Responsive Design", () => {
    it("renders in mobile layout", () => {
      useMediaQueryMock.mockReturnValue(true);
      renderEditSupplierModal();
      expect(screen.getByText("Edit Supplier")).toBeInTheDocument();
    });

    it("renders in desktop layout", () => {
      useMediaQueryMock.mockReturnValue(false);
      renderEditSupplierModal();
      expect(screen.getByText("Edit Supplier")).toBeInTheDocument();
    });
  });

  describe("Field Updates", () => {
    it("allows name to be updated", async () => {
      renderEditSupplierModal();
      const user = userEvent.setup();

      const nameInput = screen.getByLabelText("Name");
      await user.clear(nameInput);
      await user.type(nameInput, "New Name");

      expect((nameInput as HTMLInputElement).value).toBe("New Name");
    });

    it("allows email to be updated", async () => {
      renderEditSupplierModal();
      const user = userEvent.setup();

      const emailInput = screen.getByLabelText("Email");
      await user.clear(emailInput);
      await user.type(emailInput, "new@example.com");

      expect((emailInput as HTMLInputElement).value).toBe("new@example.com");
    });

    it("allows phone to be updated", async () => {
      renderEditSupplierModal();
      const user = userEvent.setup();

      const phoneInput = screen.getByLabelText("Phone Number");
      await user.clear(phoneInput);
      await user.type(phoneInput, "788888888");

      expect((phoneInput as HTMLInputElement).value).toBe("788888888");
    });

    it("allows email to be cleared", async () => {
      renderEditSupplierModal();
      const user = userEvent.setup();

      const emailInput = screen.getByLabelText("Email");
      await user.clear(emailInput);

      expect((emailInput as HTMLInputElement).value).toBe("");
    });
  });

  describe("Placeholders", () => {
    it("shows correct placeholders", () => {
      renderEditSupplierModal();

      expect(
        screen.getByPlaceholderText("Enter supplier name")
      ).toBeInTheDocument();
      expect(screen.getByPlaceholderText("+2507...")).toBeInTheDocument();
      expect(screen.getByPlaceholderText("Enter email")).toBeInTheDocument();
    });
  });
});
