import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import userEvent from "@testing-library/user-event";
import DeleteCustomerModal from "../DeleteCustomerModal";
import { Customer } from "../types/customer";

// Mock kivufrontendcommon
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#6f49c9",
  BRAND_HOVER: "#5a3ba8",
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

// Mock useDeleteCustomer
const mockMutateAsync = jest.fn();
let mockIsPending = false;

jest.mock("../../../hooks/api/useCustomer", () => ({
  useDeleteCustomer: () => ({
    mutateAsync: mockMutateAsync,
    isPending: mockIsPending
  })
}));

// Mock MUI LoadingButton
jest.mock("@mui/lab", () => ({
  LoadingButton: ({
    children,
    onClick,
    loading,
    ...rest
  }: {
    children: React.ReactNode;
    onClick?: () => void;
    loading?: boolean;
    [key: string]: unknown;
  }) => (
    <button onClick={onClick} disabled={loading} {...rest}>
      {children}
    </button>
  )
}));

const mockCustomer: Customer = {
  id: "CUST-001",
  name: "John Doe"
};

const createMockStore = ({
  companyId,
  userCompanyId,
  employeeCompanyId,
  storeCompanyId
}: {
  companyId?: string;
  userCompanyId?: string;
  employeeCompanyId?: string;
  storeCompanyId?: string;
} = {}) =>
  configureStore({
    reducer: {
      user: () => ({ userDetails: { companyId: userCompanyId } }),
      profile: () => ({ companyData: { id: companyId } }),
      employees: () => ({ employeeDetail: { companyId: employeeCompanyId } }),
      store: () => ({ storeDetails: { companyId: storeCompanyId } })
    }
  });

describe("DeleteCustomerModal", () => {
  const theme = createTheme();
  const mockOnClose = jest.fn();

  const renderModal = (
    open = true,
    customer = mockCustomer,
    storeOverrides = {}
  ) => {
    const store = createMockStore({ companyId: "COMP-001", ...storeOverrides });
    return render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <DeleteCustomerModal
            open={open}
            onClose={mockOnClose}
            customer={customer}
          />
        </ThemeProvider>
      </Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockMutateAsync.mockResolvedValue({});
    mockIsPending = false;
  });

  describe("Rendering", () => {
    it("renders modal with warning icon when open", () => {
      renderModal();
      expect(screen.getByTestId("WarningAmberRoundedIcon")).toBeInTheDocument();
    });

    it("renders the modal title", () => {
      renderModal();
      expect(screen.getByText("Delete Customer")).toBeInTheDocument();
    });

    it("renders the confirmation message with customer name", () => {
      renderModal();
      expect(
        screen.getByText(
          (_, element) =>
            element?.tagName === "P" &&
            element.textContent?.includes("Are you sure you want to delete") &&
            element.textContent?.includes("John Doe") &&
            element.textContent?.includes("This action cannot be undone.")
        )
      ).toBeInTheDocument();
    });

    it("renders No and Yes, Delete buttons", () => {
      renderModal();
      expect(screen.getByRole("button", { name: "No" })).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Yes, Delete" })
      ).toBeInTheDocument();
    });

    it("does not render modal content when open is false", () => {
      renderModal(false);
      expect(screen.queryByText("Delete Customer")).not.toBeInTheDocument();
    });

    it("renders correct customer name in confirmation message", () => {
      const anotherCustomer: Customer = { id: "CUST-002", name: "Jane Smith" };
      renderModal(true, anotherCustomer);
      expect(screen.getByText("Jane Smith")).toBeInTheDocument();
    });
  });

  describe("Interactions", () => {
    it("calls onClose when No button is clicked", () => {
      renderModal();
      fireEvent.click(screen.getByRole("button", { name: "No" }));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("calls deleteCustomer.mutateAsync with correct args when Yes, Delete is clicked", async () => {
      const user = userEvent.setup();
      renderModal();

      await user.click(screen.getByRole("button", { name: "Yes, Delete" }));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith({
          customerId: "CUST-001",
          companyId: "COMP-001"
        });
      });
    });

    it("calls onClose after successful deletion", async () => {
      const user = userEvent.setup();
      renderModal();

      await user.click(screen.getByRole("button", { name: "Yes, Delete" }));

      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });
    });

    it("logs error and does not call onClose when deletion fails", async () => {
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();
      mockMutateAsync.mockRejectedValue(new Error("Delete failed"));

      const user = userEvent.setup();
      renderModal();

      await user.click(screen.getByRole("button", { name: "Yes, Delete" }));

      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          "❌ Failed to delete customer:",
          expect.any(Error)
        );
      });

      expect(mockOnClose).not.toHaveBeenCalled();
      consoleErrorSpy.mockRestore();
    });
  });

  describe("Loading State", () => {
    it("shows Deleting... text on button when isPending is true", () => {
      mockIsPending = true;
      renderModal();
      expect(screen.getByText("Deleting...")).toBeInTheDocument();
      mockIsPending = false;
    });

    it("disables the delete button when isPending is true", () => {
      mockIsPending = true;
      renderModal();
      expect(
        screen.getByRole("button", { name: "Deleting..." })
      ).toBeDisabled();
      mockIsPending = false;
    });

    it("shows Yes, Delete text when not pending", () => {
      renderModal();
      expect(
        screen.getByRole("button", { name: "Yes, Delete" })
      ).toBeInTheDocument();
    });
  });

  describe("Company ID Resolution", () => {
    it("uses profile companyId as first priority", async () => {
      const user = userEvent.setup();
      renderModal(true, mockCustomer, {
        companyId: "PROFILE-CO",
        userCompanyId: "USER-CO"
      });

      await user.click(screen.getByRole("button", { name: "Yes, Delete" }));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({ companyId: "PROFILE-CO" })
        );
      });
    });

    it("falls back to userCompanyId when profile companyId is absent", async () => {
      const user = userEvent.setup();
      renderModal(true, mockCustomer, {
        companyId: undefined,
        userCompanyId: "USER-CO"
      });

      await user.click(screen.getByRole("button", { name: "Yes, Delete" }));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({ companyId: "USER-CO" })
        );
      });
    });

    it("falls back to employeeCompanyId when others are absent", async () => {
      const user = userEvent.setup();
      renderModal(true, mockCustomer, {
        companyId: undefined,
        userCompanyId: undefined,
        employeeCompanyId: "EMP-CO"
      });

      await user.click(screen.getByRole("button", { name: "Yes, Delete" }));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({ companyId: "EMP-CO" })
        );
      });
    });

    it("renders nothing and logs error when no companyId is available", () => {
      const consoleErrorSpy = jest.spyOn(console, "error").mockImplementation();

      renderModal(true, mockCustomer, {
        companyId: undefined,
        userCompanyId: undefined,
        employeeCompanyId: undefined,
        storeCompanyId: undefined
      });

      expect(screen.queryByText("Delete Customer")).not.toBeInTheDocument();
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        "❌ No companyId found for deleting customer"
      );

      consoleErrorSpy.mockRestore();
    });
  });

  describe("Translations", () => {
    it("renders translated modal title", () => {
      renderModal();
      expect(screen.getByText("Delete Customer")).toBeInTheDocument();
    });

    it("renders translated confirmation message", () => {
      renderModal();
      expect(
        screen.getByText(
          (_, element) =>
            element?.tagName === "P" &&
            element.textContent?.includes("Are you sure you want to delete") &&
            element.textContent?.includes("This action cannot be undone.")
        )
      ).toBeInTheDocument();
    });

    it("renders translated No button", () => {
      renderModal();
      expect(screen.getByRole("button", { name: "No" })).toBeInTheDocument();
    });

    it("renders translated Yes, Delete button", () => {
      renderModal();
      expect(
        screen.getByRole("button", { name: "Yes, Delete" })
      ).toBeInTheDocument();
    });
  });
});
