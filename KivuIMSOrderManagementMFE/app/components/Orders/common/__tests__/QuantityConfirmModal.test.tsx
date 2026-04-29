jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    /** Mirrors i18next-style {{placeholder}} interpolation for default strings. */
    t: (
      _key: string,
      defaultValue: string,
      options: Record<string, string | number> = {}
    ) =>
      defaultValue.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, name: string) =>
        options[name] !== undefined && options[name] !== null
          ? String(options[name])
          : `{{${name}}}`
      )
  })
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import QuantityConfirmModal from "../QuantityConfirmModal";

// ── Default props ─────────────────────────────────────────────────────────────

const onClose = jest.fn();
const onConfirm = jest.fn();

const defaultProps = {
  open: true,
  onClose,
  onConfirm,
  productName: "Widget A",
  remainingQuantity: 20
};

const renderModal = (
  overrides: Partial<typeof defaultProps> & Record<string, unknown> = {}
) => render(<QuantityConfirmModal {...defaultProps} {...overrides} />);

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("QuantityConfirmModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── Rendering ───────────────────────────────────────────────────────────────

  it("renders nothing when open is false", () => {
    renderModal({ open: false });

    expect(screen.queryByText("Widget A")).not.toBeInTheDocument();
  });

  it("renders product name", () => {
    renderModal();

    expect(screen.getByText("Widget A")).toBeInTheDocument();
  });

  it("renders remaining quantity with default unit", () => {
    renderModal();

    expect(screen.getByText("Remaining: 20 units")).toBeInTheDocument();
  });

  it("renders remaining quantity with custom unit", () => {
    renderModal({ unit: "kg" });

    expect(screen.getByText("Remaining: 20 kg")).toBeInTheDocument();
  });

  it("renders the quantity input with label", () => {
    renderModal();

    expect(screen.getByLabelText("Enter quantity")).toBeInTheDocument();
  });

  it("initialises quantity input to 1", () => {
    renderModal();

    expect(screen.getByLabelText("Enter quantity")).toHaveValue(1);
  });

  it("renders Cancel and Confirm buttons", () => {
    renderModal();

    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Confirm" })).toBeInTheDocument();
  });

  it("renders 'Confirming…' on the confirm button when isLoading is true", () => {
    renderModal({ isLoading: true });

    expect(
      screen.getByRole("button", { name: "Confirming…" })
    ).toBeInTheDocument();
  });

  it("disables both buttons when isLoading is true", () => {
    renderModal({ isLoading: true });

    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Confirming…" })).toBeDisabled();
  });

  // ── Validation ──────────────────────────────────────────────────────────────

  it("shows error when quantity is 0 and Confirm is clicked", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "0" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(screen.getByText("Quantity must be at least 1")).toBeInTheDocument();
  });

  it("shows error when quantity exceeds remainingQuantity", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "99" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(screen.getByText("Maximum 20 units available")).toBeInTheDocument();
  });

  it("error message includes custom unit when exceeding max", () => {
    renderModal({ unit: "kg" });

    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "99" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(screen.getByText("Maximum 20 kg available")).toBeInTheDocument();
  });

  it("does not call onConfirm when validation fails", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "0" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("shows the error as helperText on the input", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "0" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(screen.getByText("Quantity must be at least 1")).toBeInTheDocument();
  });

  // ── Successful confirm ──────────────────────────────────────────────────────

  it("calls onConfirm with the entered quantity on valid input", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "5" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(onConfirm).toHaveBeenCalledWith(5);
  });

  it("calls onConfirm when quantity equals remainingQuantity exactly", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "20" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(onConfirm).toHaveBeenCalledWith(20);
  });

  it("calls onConfirm with default quantity of 1 without changing input", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(onConfirm).toHaveBeenCalledWith(1);
  });

  it("clears error after a valid confirm", () => {
    renderModal();

    // Trigger error first
    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "0" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.getByText("Quantity must be at least 1")).toBeInTheDocument();

    // Now enter a valid value and confirm
    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "5" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(
      screen.queryByText("Quantity must be at least 1")
    ).not.toBeInTheDocument();
  });

  // ── Input behaviour ─────────────────────────────────────────────────────────

  it("updates the displayed quantity when the input changes", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "8" }
    });

    expect(screen.getByLabelText("Enter quantity")).toHaveValue(8);
  });

  it("clamps non-numeric input to 0", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "abc" }
    });

    expect(screen.getByLabelText("Enter quantity")).toHaveValue(0);
  });

  it("clamps negative input to 0", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "-3" }
    });

    expect(screen.getByLabelText("Enter quantity")).toHaveValue(0);
  });

  // ── Cancel ──────────────────────────────────────────────────────────────────

  it("calls onClose when Cancel is clicked", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not call onConfirm when Cancel is clicked", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onConfirm).not.toHaveBeenCalled();
  });

  // ── Enter key ───────────────────────────────────────────────────────────────

  it("calls onConfirm when Enter is pressed with valid quantity", () => {
    renderModal();

    const input = screen.getByLabelText("Enter quantity");
    fireEvent.change(input, { target: { value: "3" } });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

    expect(onConfirm).toHaveBeenCalledWith(3);
  });

  it("shows validation error when Enter is pressed with quantity 0", () => {
    renderModal();

    const input = screen.getByLabelText("Enter quantity");
    fireEvent.change(input, { target: { value: "0" } });
    fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

    expect(screen.getByText("Quantity must be at least 1")).toBeInTheDocument();
  });

  it("does not call onConfirm when a non-Enter key is pressed", () => {
    renderModal();

    const input = screen.getByLabelText("Enter quantity");
    fireEvent.change(input, { target: { value: "5" } });
    fireEvent.keyDown(input, { key: "Tab", code: "Tab" });

    expect(onConfirm).not.toHaveBeenCalled();
  });

  // ── State reset on reopen ───────────────────────────────────────────────────

  it("resets quantity to 1 when modal reopens", async () => {
    const { rerender } = renderModal();

    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "15" }
    });
    expect(screen.getByLabelText("Enter quantity")).toHaveValue(15);

    rerender(<QuantityConfirmModal {...defaultProps} open={false} />);
    rerender(<QuantityConfirmModal {...defaultProps} open={true} />);

    await waitFor(() => {
      expect(screen.getByLabelText("Enter quantity")).toHaveValue(1);
    });
  });

  it("resets error when modal reopens", async () => {
    const { rerender } = renderModal();

    fireEvent.change(screen.getByLabelText("Enter quantity"), {
      target: { value: "0" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.getByText("Quantity must be at least 1")).toBeInTheDocument();

    rerender(<QuantityConfirmModal {...defaultProps} open={false} />);
    rerender(<QuantityConfirmModal {...defaultProps} open={true} />);

    await waitFor(() => {
      expect(
        screen.queryByText("Quantity must be at least 1")
      ).not.toBeInTheDocument();
    });
  });
});
