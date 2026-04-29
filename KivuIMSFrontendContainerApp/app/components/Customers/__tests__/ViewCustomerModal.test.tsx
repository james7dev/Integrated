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
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import ViewCustomerModal from "../ViewCustomerModal";
import { Customer } from "../types/customer";
import { CustomerType } from "../enums/customerType";

// Mock hooks
const mockDeleteCustomer = jest.fn();
let mockDeletePending = false;

jest.mock("../../../hooks/api/useCustomer", () => ({
  useDeleteCustomer: () => ({
    mutateAsync: mockDeleteCustomer,
    isPending: mockDeletePending
  })
}));

// Mock Redux store
const createMockStore = (companyId: string | null = "COMP-001") => {
  return configureStore({
    reducer: {
      user: () => ({
        userDetails: companyId ? { companyId } : null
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
const mockCustomer: Customer = {
  id: "CUST-001",
  companyId: "COMP-001",
  name: "John Doe",
  phone: "+1-555-0101",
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

const mockCustomerWithCompany: Customer = {
  ...mockCustomer,
  id: "CUST-002",
  name: "Tech Solutions Inc.",
  tin: "12-3456789",
  type: CustomerType.COMPANY,
  email: "contact@techsolutions.com"
};

const mockCustomerNoAddress: Customer = {
  id: "CUST-003",
  companyId: "COMP-001",
  name: "Jane Smith",
  phone: "+1-555-0102",
  type: CustomerType.INDIVIDUAL
};

describe("ViewCustomerModal", () => {
  const theme = createTheme();
  const mockOnClose = jest.fn();
  const mockOnDelete = jest.fn();

  const renderModal = (
    customer = mockCustomer,
    open = true,
    onClose = mockOnClose,
    onDelete = mockOnDelete,
    companyId: string | null = "COMP-001"
  ) => {
    const store = createMockStore(companyId);
    return render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <ViewCustomerModal
            open={open}
            onClose={onClose}
            customer={customer}
            onDelete={onDelete}
          />
        </ThemeProvider>
      </Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockDeleteCustomer.mockResolvedValue(true);
    mockDeletePending = false;
  });

  describe("Rendering", () => {
    it("renders modal with customer details when open", () => {
      renderModal();

      expect(
        screen.getByRole("heading", { name: "Customer Details" })
      ).toBeInTheDocument();
      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("+1-555-0101")).toBeInTheDocument();
      expect(screen.getByText("john.doe@example.com")).toBeInTheDocument();
    });

    it("does not render modal when open is false", () => {
      renderModal(mockCustomer, false);

      expect(
        screen.queryByRole("heading", { name: "Customer Details" })
      ).not.toBeInTheDocument();
    });

    it("displays customer type chip for INDIVIDUAL", () => {
      renderModal();

      const chip = screen.getByText("INDIVIDUAL");
      expect(chip).toBeInTheDocument();
    });

    it("displays customer type chip for COMPANY", () => {
      renderModal(mockCustomerWithCompany);

      const chip = screen.getByText("COMPANY");
      expect(chip).toBeInTheDocument();
    });

    it("displays TIN for company customers", () => {
      renderModal(mockCustomerWithCompany);

      expect(
        screen.getByText("TIN (Tax Identification Number):")
      ).toBeInTheDocument();
      expect(screen.getByText("12-3456789")).toBeInTheDocument();
    });

    it("does not display TIN for individual customers", () => {
      renderModal();

      expect(
        screen.queryByText("TIN (Tax Identification Number):")
      ).not.toBeInTheDocument();
    });

    it("displays all address fields when address is provided", () => {
      renderModal();

      expect(screen.getByText("Country:")).toBeInTheDocument();
      expect(screen.getByText("Rwanda")).toBeInTheDocument();
      expect(screen.getByText("Province:")).toBeInTheDocument();
      expect(screen.getByText("Kigali")).toBeInTheDocument();
      expect(screen.getByText("District:")).toBeInTheDocument();
      expect(screen.getByText("Nyarugenge")).toBeInTheDocument();
      expect(screen.getByText("Sector:")).toBeInTheDocument();
      expect(screen.getAllByText("Nyamirambo").length).toBeGreaterThan(0);
      expect(screen.getByText("Cell:")).toBeInTheDocument();
      expect(screen.getByText("Village:")).toBeInTheDocument();
      expect(screen.getByText("Street Address:")).toBeInTheDocument();
      expect(screen.getByText("101 Main St")).toBeInTheDocument();
    });

    it("does not display address fields when address is not provided", () => {
      renderModal(mockCustomerNoAddress);

      expect(screen.queryByText("Country:")).not.toBeInTheDocument();
      expect(screen.getByText("Name:")).toBeInTheDocument();
      expect(screen.getByText("Jane Smith")).toBeInTheDocument();
    });

    it("displays email when provided", () => {
      renderModal();

      expect(screen.getByText("Email:")).toBeInTheDocument();
      expect(screen.getByText("john.doe@example.com")).toBeInTheDocument();
    });

    it("does not display email field when email is not provided", () => {
      renderModal(mockCustomerNoAddress);

      expect(screen.queryByText("Email:")).not.toBeInTheDocument();
    });
  });

  describe("Close and Delete", () => {
    it("calls onClose when Close button is clicked", () => {
      renderModal();

      const closeButton = screen.getByRole("button", { name: "Close" });
      fireEvent.click(closeButton);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when close icon is clicked", () => {
      renderModal();

      const closeIcon = screen.getByTestId("CloseIcon").closest("button");
      if (closeIcon) {
        fireEvent.click(closeIcon);
      }

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("calls deleteCustomer and onDelete when Delete button is clicked", async () => {
      renderModal();

      const deleteButton = screen.getByRole("button", { name: "Delete" });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(mockDeleteCustomer).toHaveBeenCalledWith({
          customerId: "CUST-001",
          companyId: "COMP-001"
        });
      });

      await waitFor(() => {
        expect(mockOnDelete).toHaveBeenCalled();
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it("calls onClose even if onDelete is not provided", async () => {
      renderModal(mockCustomer, true, mockOnClose, undefined);

      const deleteButton = screen.getByRole("button", { name: "Delete" });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(mockDeleteCustomer).toHaveBeenCalled();
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it("handles delete error gracefully", async () => {
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
      mockDeleteCustomer.mockRejectedValue(new Error("Delete failed"));

      renderModal();

      const deleteButton = screen.getByRole("button", { name: "Delete" });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(mockDeleteCustomer).toHaveBeenCalled();
      });

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          "❌ Failed to delete customer:",
          expect.any(Error)
        );
      });

      consoleErrorSpy.mockRestore();
    });

    it("does not call deleteCustomer when companyId is not available", async () => {
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
      renderModal(mockCustomer, true, mockOnClose, mockOnDelete, null);

      const deleteButton = screen.getByRole("button", { name: "Delete" });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          "❌ Cannot delete customer: companyId not found"
        );
      });

      expect(mockDeleteCustomer).not.toHaveBeenCalled();
      expect(mockOnDelete).not.toHaveBeenCalled();
      expect(mockOnClose).not.toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });
  });

  describe("Loading States", () => {
    it("disables delete button when delete is pending", () => {
      mockDeletePending = true;
      renderModal();

      const deleteButton = screen.getByRole("button", { name: "Delete" });
      expect(deleteButton).toBeDisabled();

      mockDeletePending = false;
    });

    it("shows loading state on delete button when pending", () => {
      mockDeletePending = true;
      renderModal();

      const deleteButton = screen.getByRole("button", { name: "Delete" });
      expect(deleteButton).toHaveClass("MuiButton-loading");
      expect(deleteButton).toBeDisabled();

      mockDeletePending = false;
    });
  });

  describe("Grid Layout", () => {
    it("renders fields in grid layout", () => {
      renderModal();

      const nameLabel = screen.getByText("Name:");
      const nameValue = screen.getByText("John Doe");

      expect(nameLabel).toBeInTheDocument();
      expect(nameValue).toBeInTheDocument();
    });

    it("renders all fields with proper labels and values", () => {
      renderModal(mockCustomerWithCompany);

      const fields = [
        ["Name:", "Tech Solutions Inc."],
        ["Customer Type:", "COMPANY"],
        ["TIN (Tax Identification Number):", "12-3456789"],
        ["Phone:", "+1-555-0101"],
        ["Email:", "contact@techsolutions.com"]
      ];

      fields.forEach(([label, value]) => {
        expect(screen.getByText(label)).toBeInTheDocument();
        if (label !== "Customer Type:") {
          expect(screen.getByText(value)).toBeInTheDocument();
        }
      });
    });
  });
});
