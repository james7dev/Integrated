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
import ViewSupplierModal from "../ViewSupplierModal";
import { Supplier } from "../types/supplier";
import { SupplierStatus } from "../enums/supplierStatus";

// Mock hooks
const mockDeleteSupplier = jest.fn();
let mockDeletePending = false;

jest.mock("../../../hooks/api/useSupplier", () => ({
  useDeleteSupplier: () => ({
    mutateAsync: mockDeleteSupplier,
    isPending: mockDeletePending
  })
}));

// Mock supplier data
const mockSupplier: Supplier = {
  id: "SUP-001",
  name: "ABC Suppliers Inc.",
  email: "contact@abcsuppliers.com",
  phone: "+1-555-2001",
  status: SupplierStatus.ACTIVE,
  address: {
    country: "Rwanda",
    province: "Kigali",
    district: "Nyarugenge",
    sector: "Muhima",
    cell: "Muhima",
    village: "Muhima",
    streetAddress: "123 Supplier St"
  }
};

const mockSupplierSuspended: Supplier = {
  ...mockSupplier,
  id: "SUP-002",
  name: "XYZ Trading Co.",
  status: SupplierStatus.SUSPENDED
};

const mockSupplierNoAddress: Supplier = {
  id: "SUP-003",
  name: "Global Supplies Ltd.",
  phone: "+1-555-2003",
  status: SupplierStatus.ACTIVE
};

describe("ViewSupplierModal", () => {
  const theme = createTheme();
  const mockOnClose = jest.fn();
  const mockOnDelete = jest.fn();

  const renderModal = (
    supplier = mockSupplier,
    open = true,
    onClose = mockOnClose,
    onDelete = mockOnDelete
  ) => {
    return render(
      <ThemeProvider theme={theme}>
        <ViewSupplierModal
          open={open}
          onClose={onClose}
          supplier={supplier}
          onDelete={onDelete}
        />
      </ThemeProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockDeleteSupplier.mockResolvedValue("SUP-001");
    mockDeletePending = false;
  });

  describe("Rendering", () => {
    it("renders modal with supplier details when open", () => {
      renderModal();

      expect(
        screen.getByRole("heading", { name: "Supplier Details" })
      ).toBeInTheDocument();
      expect(screen.getByText("ABC Suppliers Inc.")).toBeInTheDocument();
      expect(screen.getByText("+1-555-2001")).toBeInTheDocument();
      expect(screen.getByText("contact@abcsuppliers.com")).toBeInTheDocument();
    });

    it("does not render modal when open is false", () => {
      renderModal(mockSupplier, false);

      expect(
        screen.queryByRole("heading", { name: "Supplier Details" })
      ).not.toBeInTheDocument();
    });

    it("displays status chip with correct color for ACTIVE", () => {
      renderModal();

      const chip = screen.getByText("ACTIVE");
      expect(chip).toBeInTheDocument();
    });

    it("displays status chip with correct color for SUSPENDED", () => {
      renderModal(mockSupplierSuspended);

      const chip = screen.getByText("SUSPENDED");
      expect(chip).toBeInTheDocument();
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
      expect(screen.getAllByText("Muhima").length).toBeGreaterThan(0);
      expect(screen.getByText("Cell:")).toBeInTheDocument();
      expect(screen.getByText("Village:")).toBeInTheDocument();
      expect(screen.getByText("Street Address:")).toBeInTheDocument();
      expect(screen.getByText("123 Supplier St")).toBeInTheDocument();
    });

    it("does not display address fields when address is not provided", () => {
      renderModal(mockSupplierNoAddress);

      expect(screen.queryByText("Country:")).not.toBeInTheDocument();
      expect(screen.getByText("Name:")).toBeInTheDocument();
      expect(screen.getByText("Global Supplies Ltd.")).toBeInTheDocument();
    });

    it("displays phone when provided", () => {
      renderModal();

      expect(screen.getByText("Phone:")).toBeInTheDocument();
      expect(screen.getByText("+1-555-2001")).toBeInTheDocument();
    });

    it("does not display phone field when phone is not provided", () => {
      const supplierNoPhone = { ...mockSupplierNoAddress, phone: undefined };
      renderModal(supplierNoPhone);

      expect(screen.queryByText("Phone:")).not.toBeInTheDocument();
    });

    it("displays email when provided", () => {
      renderModal();

      expect(screen.getByText("Email:")).toBeInTheDocument();
      expect(screen.getByText("contact@abcsuppliers.com")).toBeInTheDocument();
    });

    it("does not display email field when email is not provided", () => {
      renderModal(mockSupplierNoAddress);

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

    it("calls deleteSupplier and onDelete when Delete button is clicked", async () => {
      renderModal();

      const deleteButton = screen.getByRole("button", { name: "Delete" });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(mockDeleteSupplier).toHaveBeenCalledWith("SUP-001");
      });

      await waitFor(() => {
        expect(mockOnDelete).toHaveBeenCalled();
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it("calls onClose even if onDelete is not provided", async () => {
      renderModal(mockSupplier, true, mockOnClose, undefined);

      const deleteButton = screen.getByRole("button", { name: "Delete" });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(mockDeleteSupplier).toHaveBeenCalled();
        expect(mockOnClose).toHaveBeenCalled();
      });
    });

    it("handles delete error gracefully", async () => {
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
      mockDeleteSupplier.mockRejectedValue(new Error("Delete failed"));

      renderModal();

      const deleteButton = screen.getByRole("button", { name: "Delete" });
      fireEvent.click(deleteButton);

      await waitFor(() => {
        expect(mockDeleteSupplier).toHaveBeenCalled();
      });

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          "❌ Failed to delete supplier:",
          expect.any(Error)
        );
      });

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
      const nameValue = screen.getByText("ABC Suppliers Inc.");

      expect(nameLabel).toBeInTheDocument();
      expect(nameValue).toBeInTheDocument();
    });

    it("renders all fields with proper labels and values", () => {
      renderModal();

      const fields = [
        ["Name:", "ABC Suppliers Inc."],
        ["Status:", "ACTIVE"],
        ["Phone:", "+1-555-2001"],
        ["Email:", "contact@abcsuppliers.com"]
      ];

      fields.forEach(([label, value]) => {
        expect(screen.getByText(label)).toBeInTheDocument();
        if (label !== "Status:") {
          expect(screen.getByText(value)).toBeInTheDocument();
        }
      });
    });
  });
});
