/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import userEvent from "@testing-library/user-event";
import AddSupplierModal from "../AddSupplierModal";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { UserRole } from "../../Profile/enums/profileEnums";
import { SupplierStatus } from "../enums/supplierStatus";

// ----------------------
// Mock Modules
// ----------------------

const mockCreateSupplier = jest.fn();
let mockCreateSupplierPending = false;

jest.mock("../../../hooks/api/useSupplier", () => ({
  useCreateSupplier: () => ({
    mutateAsync: mockCreateSupplier,
    get isPending() {
      return mockCreateSupplierPending;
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
  ),
  getDefaultCountryCode: jest.fn(() => "RW"),
  validatePhoneWithCountrySelection: jest.fn((phone: string) => {
    if (!phone || phone.trim() === "") return true;
    const cleaned = phone.replace(/\D/g, "");
    return cleaned.length >= 9 && cleaned.length <= 15;
  }),
  captureSentryException: jest.fn()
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

const createTestStore = () =>
  configureStore({
    reducer: {
      user: () => ({
        userDetails: {
          companyId: "COMP-001",
          role: UserRole.STORE_ADMIN
        }
      }),
      store: () => ({
        storeList: [],
        storeUsers: [],
        storeSuppliers: []
      })
    }
  });

const renderAddSupplierModal = (open = true, onClose = jest.fn()) => {
  const store = createTestStore();
  return render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <AddSupplierModal open={open} onClose={onClose} />
      </QueryClientProvider>
    </Provider>
  );
};

// ----------------------
// Tests
// ----------------------
describe("AddSupplierModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useMediaQueryMock.mockReturnValue(false);
    mockCreateSupplierPending = false;
    mockCreateSupplier.mockResolvedValue({
      createSupplier: {
        code: "OK",
        supplier: {
          id: "supplier-1",
          name: "Test Supplier",
          status: SupplierStatus.ACTIVE
        }
      }
    });
  });

  describe("Basic Rendering", () => {
    it("renders modal when open", () => {
      renderAddSupplierModal(true);

      expect(screen.getByText("Add Supplier")).toBeInTheDocument();
      expect(screen.getByLabelText("Name")).toBeInTheDocument();
      expect(
        screen.getByLabelText("Phone (optional if email)")
      ).toBeInTheDocument();
      expect(
        screen.getByLabelText("Email (optional if phone)")
      ).toBeInTheDocument();
      expect(screen.getByText("Create Supplier")).toBeInTheDocument();
      expect(screen.getByText("Cancel")).toBeInTheDocument();
    });

    it("does not render when closed", () => {
      renderAddSupplierModal(false);
      expect(screen.queryByText("Add Supplier")).not.toBeInTheDocument();
    });

    it("renders all form fields", () => {
      renderAddSupplierModal();
      expect(screen.getByLabelText("Name")).toBeInTheDocument();
      expect(
        screen.getByLabelText("Phone (optional if email)")
      ).toBeInTheDocument();
      expect(
        screen.getByLabelText("Email (optional if phone)")
      ).toBeInTheDocument();
      expect(screen.getByLabelText("Code")).toBeInTheDocument();
      expect(screen.getByTestId("address-form")).toBeInTheDocument();
    });

    it("renders address section title", () => {
      renderAddSupplierModal();
      expect(screen.getByText("Address")).toBeInTheDocument();
    });
  });

  describe("Default Values", () => {
    it("initializes with empty fields", () => {
      renderAddSupplierModal();

      expect((screen.getByLabelText("Name") as HTMLInputElement).value).toBe(
        ""
      );
      expect(
        (screen.getByLabelText("Phone (optional if email)") as HTMLInputElement)
          .value
      ).toBe("");
      expect(
        (screen.getByLabelText("Email (optional if phone)") as HTMLInputElement)
          .value
      ).toBe("");
    });

    it("has country code selector", () => {
      renderAddSupplierModal();
      expect(screen.getByLabelText("Code")).toBeInTheDocument();
    });
  });

  describe("Form Validation", () => {
    it("shows error when name is empty", async () => {
      renderAddSupplierModal();
      const user = userEvent.setup();

      await user.click(screen.getByText("Create Supplier"));

      await waitFor(() => {
        expect(screen.getByText("Name is required")).toBeInTheDocument();
      });
    });

    it("shows error when neither phone nor email is provided", async () => {
      renderAddSupplierModal();
      const user = userEvent.setup();

      await user.type(screen.getByLabelText("Name"), "Test");
      await user.click(screen.getByText("Create Supplier"));

      await waitFor(() => {
        expect(
          screen.getByText("Provide a phone number or an email address")
        ).toBeInTheDocument();
      });
    });

    it("shows error for invalid email", async () => {
      renderAddSupplierModal();
      const user = userEvent.setup();

      await user.type(
        screen.getByLabelText("Email (optional if phone)"),
        "invalid"
      );
      await user.click(screen.getByText("Create Supplier"));

      await waitFor(() => {
        expect(screen.getByText("Invalid email format")).toBeInTheDocument();
      });
    });
  });

  describe("Form Submission", () => {
    it.skip("submits successfully", async () => {
      const onClose = jest.fn();
      renderAddSupplierModal(true, onClose);
      const user = userEvent.setup();

      await user.type(screen.getByLabelText("Name"), "Test Supplier");
      await user.type(
        screen.getByLabelText("Phone (optional if email)"),
        "782484464"
      );
      await user.click(screen.getByText("Create Supplier"));

      await waitFor(() => {
        expect(mockCreateSupplier).toHaveBeenCalled();
        expect(onClose).toHaveBeenCalled();
      });
    });

    it.skip("submits with email", async () => {
      const onClose = jest.fn();
      renderAddSupplierModal(true, onClose);
      const user = userEvent.setup();

      await user.type(screen.getByLabelText("Name"), "Test Supplier");
      await user.type(
        screen.getByLabelText("Phone (optional if email)"),
        "782484464"
      );
      await user.type(
        screen.getByLabelText("Email (optional if phone)"),
        "test@example.com"
      );
      await user.click(screen.getByText("Create Supplier"));

      await waitFor(() => {
        expect(mockCreateSupplier).toHaveBeenCalledWith(
          expect.objectContaining({
            email: "test@example.com"
          })
        );
      });
    });

    it.skip("submits without email", async () => {
      const onClose = jest.fn();
      renderAddSupplierModal(true, onClose);
      const user = userEvent.setup();

      await user.type(screen.getByLabelText("Name"), "Test Supplier");
      await user.type(
        screen.getByLabelText("Phone (optional if email)"),
        "782484464"
      );
      await user.click(screen.getByText("Create Supplier"));

      await waitFor(() => {
        expect(mockCreateSupplier).toHaveBeenCalledWith(
          expect.objectContaining({ email: null })
        );
      });
    });

    it.skip("uses selected country code", async () => {
      const onClose = jest.fn();
      renderAddSupplierModal(true, onClose);
      const user = userEvent.setup();

      await user.type(screen.getByLabelText("Name"), "Test");
      await user.click(screen.getByLabelText("Code"));

      const usOptions = await screen.findAllByText("🇺🇸 +1");
      await user.click(usOptions[usOptions.length - 1]);

      await user.type(
        screen.getByLabelText("Phone (optional if email)"),
        "5551234567"
      );
      await user.click(screen.getByText("Create Supplier"));

      await waitFor(() => {
        expect(mockCreateSupplier).toHaveBeenCalledWith(
          expect.objectContaining({ phone: "+15551234567" })
        );
      });
    });

    it.skip("handles errors without closing", async () => {
      const consoleError = jest.spyOn(console, "error").mockImplementation();
      mockCreateSupplier.mockRejectedValueOnce(new Error("Network error"));

      const onClose = jest.fn();
      renderAddSupplierModal(true, onClose);
      const user = userEvent.setup();

      await user.type(screen.getByLabelText("Name"), "Test");
      await user.type(
        screen.getByLabelText("Phone (optional if email)"),
        "782484464"
      );
      await user.click(screen.getByText("Create Supplier"));

      await waitFor(() => {
        expect(consoleError).toHaveBeenCalled();
        expect(onClose).not.toHaveBeenCalled();
      });

      consoleError.mockRestore();
    });
  });

  describe("Loading State", () => {
    it("disables form when loading", () => {
      mockCreateSupplierPending = true;
      renderAddSupplierModal();

      expect(screen.getByLabelText("Name")).toBeDisabled();
      expect(screen.getByLabelText("Phone (optional if email)")).toBeDisabled();
      expect(screen.getByLabelText("Email (optional if phone)")).toBeDisabled();
      expect(
        screen.getByText("Create Supplier").closest("button")
      ).toBeDisabled();
      expect(screen.getByText("Cancel")).toBeDisabled();
    });
  });

  describe("Modal Interactions", () => {
    it("closes on close button click", async () => {
      const onClose = jest.fn();
      renderAddSupplierModal(true, onClose);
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
      renderAddSupplierModal(true, onClose);
      const user = userEvent.setup();

      await user.click(screen.getByText("Cancel"));
      expect(onClose).toHaveBeenCalled();
    });
  });

  describe("Responsive Design", () => {
    it("renders in mobile", () => {
      useMediaQueryMock.mockReturnValue(true);
      renderAddSupplierModal();
      expect(screen.getByText("Add Supplier")).toBeInTheDocument();
    });

    it("renders in desktop", () => {
      useMediaQueryMock.mockReturnValue(false);
      renderAddSupplierModal();
      expect(screen.getByText("Add Supplier")).toBeInTheDocument();
    });
  });

  describe("Placeholders", () => {
    it("shows all placeholders", () => {
      renderAddSupplierModal();
      expect(
        screen.getByPlaceholderText("Enter supplier name")
      ).toBeInTheDocument();
      expect(screen.getByPlaceholderText("782484464")).toBeInTheDocument();
      expect(screen.getByPlaceholderText("Enter email")).toBeInTheDocument();
    });
  });

  describe("Edge Cases", () => {
    it.skip("handles long names", async () => {
      const onClose = jest.fn();
      renderAddSupplierModal(true, onClose);
      const user = userEvent.setup();

      const longName = "A".repeat(200);
      await user.type(screen.getByLabelText("Name"), longName);
      await user.type(
        screen.getByLabelText("Phone (optional if email)"),
        "782484464"
      );
      await user.click(screen.getByText("Create Supplier"));

      await waitFor(() => {
        expect(mockCreateSupplier).toHaveBeenCalledWith(
          expect.objectContaining({ name: longName })
        );
      });
    });

    it.skip("handles whitespace", async () => {
      const onClose = jest.fn();
      renderAddSupplierModal(true, onClose);
      const user = userEvent.setup();

      await user.type(screen.getByLabelText("Name"), "  Test  ");
      await user.type(
        screen.getByLabelText("Phone (optional if email)"),
        "782484464"
      );
      await user.click(screen.getByText("Create Supplier"));

      await waitFor(() => {
        expect(mockCreateSupplier).toHaveBeenCalledWith(
          expect.objectContaining({ name: "  Test  " })
        );
      });
    });

    it.skip("handles special characters", async () => {
      const onClose = jest.fn();
      renderAddSupplierModal(true, onClose);
      const user = userEvent.setup();

      await user.type(screen.getByLabelText("Name"), "Test & Co.");
      await user.type(
        screen.getByLabelText("Phone (optional if email)"),
        "782484464"
      );
      await user.click(screen.getByText("Create Supplier"));

      await waitFor(() => {
        expect(mockCreateSupplier).toHaveBeenCalledWith(
          expect.objectContaining({ name: "Test & Co." })
        );
      });
    });
  });
});
