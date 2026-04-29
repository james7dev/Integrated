import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import userEvent from "@testing-library/user-event";
import DeleteSupplierModal from "../DeleteSupplierModal";
import { Supplier } from "../types/supplier";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#6f49c9",
  BRAND_HOVER: "#5a3ba8",
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

const mockMutateAsync = jest.fn();
let mockIsPending = false;

jest.mock("../../../hooks/api/useSupplier", () => ({
  useDeleteSupplier: () => ({
    mutateAsync: mockMutateAsync,
    isPending: mockIsPending
  })
}));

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

const mockSupplier: Supplier = {
  id: "SUP-001",
  name: "Acme Corp"
};

describe("DeleteSupplierModal", () => {
  const theme = createTheme();
  const mockOnClose = jest.fn();

  const renderModal = (open = true, supplier = mockSupplier) => {
    return render(
      <ThemeProvider theme={theme}>
        <DeleteSupplierModal
          open={open}
          onClose={mockOnClose}
          supplier={supplier}
        />
      </ThemeProvider>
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
      expect(screen.getByText("Delete Supplier")).toBeInTheDocument();
    });

    it("renders the confirmation message with supplier name", () => {
      renderModal();
      expect(
        screen.getByText(
          (_, element) =>
            element?.tagName === "P" &&
            element.textContent?.includes("Are you sure you want to delete") &&
            element.textContent?.includes("Acme Corp") &&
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
      expect(screen.queryByText("Delete Supplier")).not.toBeInTheDocument();
    });

    it("renders correct supplier name in confirmation message", () => {
      const anotherSupplier: Supplier = {
        id: "SUP-002",
        name: "Global Supplies Ltd"
      };
      renderModal(true, anotherSupplier);
      expect(screen.getByText("Global Supplies Ltd")).toBeInTheDocument();
    });
  });

  describe("Interactions", () => {
    it("calls onClose when No button is clicked", () => {
      renderModal();
      fireEvent.click(screen.getByRole("button", { name: "No" }));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("calls deleteSupplier.mutateAsync with supplier id when Yes, Delete is clicked", async () => {
      const user = userEvent.setup();
      renderModal();

      await user.click(screen.getByRole("button", { name: "Yes, Delete" }));

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith("SUP-001");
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
          "❌ Failed to delete supplier:",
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

  describe("Translations", () => {
    it("renders translated modal title", () => {
      renderModal();
      expect(screen.getByText("Delete Supplier")).toBeInTheDocument();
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
