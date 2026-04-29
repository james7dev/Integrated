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
import MeasurementConfirmModal from "../MeasurementConfirmModal";

// ── Default props ─────────────────────────────────────────────────────────────

const onClose = jest.fn();
const onConfirm = jest.fn();

const defaultProps = {
  open: true,
  onClose,
  onConfirm,
  productName: "Rice Bag",
  remainingQuantity: 50,
  unit: "kg"
};

const renderModal = (
  overrides: Partial<typeof defaultProps> & Record<string, unknown> = {}
) => render(<MeasurementConfirmModal {...defaultProps} {...overrides} />);

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("MeasurementConfirmModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── Rendering ───────────────────────────────────────────────────────────────

  it("renders nothing when open is false", () => {
    renderModal({ open: false });

    expect(screen.queryByText("Rice Bag")).not.toBeInTheDocument();
  });

  it("renders product name", () => {
    renderModal();

    expect(screen.getByText("Rice Bag")).toBeInTheDocument();
  });

  it("renders remaining quantity and unit", () => {
    renderModal();

    expect(screen.getByText("Remaining: 50 kg")).toBeInTheDocument();
  });

  it("renders the input with default measureType label", () => {
    renderModal();

    expect(screen.getByLabelText("Enter measurement (kg)")).toBeInTheDocument();
  });

  it("renders the input label with custom measureType", () => {
    renderModal({ measureType: "Weight" });

    expect(screen.getByLabelText("Enter weight (kg)")).toBeInTheDocument();
  });

  it("renders Cancel and Confirm buttons", () => {
    renderModal();

    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Confirm" })).toBeInTheDocument();
  });

  it("renders 'Confirming…' on the button when isLoading is true", () => {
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

  it("input starts empty when modal opens", () => {
    renderModal();

    expect(screen.getByLabelText("Enter measurement (kg)")).toHaveValue(null);
  });

  // ── Validation ──────────────────────────────────────────────────────────────

  it("shows error when Confirm is clicked with empty input", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(screen.getByText("Enter a valid measurement")).toBeInTheDocument();
  });

  it("shows error for non-numeric input", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter measurement (kg)"), {
      target: { value: "abc" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(screen.getByText("Enter a valid measurement")).toBeInTheDocument();
  });

  it("shows error when value is zero", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter measurement (kg)"), {
      target: { value: "0" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(screen.getByText("Enter a valid measurement")).toBeInTheDocument();
  });

  it("shows error when value is negative", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter measurement (kg)"), {
      target: { value: "-5" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(screen.getByText("Enter a valid measurement")).toBeInTheDocument();
  });

  it("shows error when value exceeds remainingQuantity", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter measurement (kg)"), {
      target: { value: "99" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(screen.getByText("Maximum 50 kg available")).toBeInTheDocument();
  });

  it("error message includes custom measureType when invalid", () => {
    renderModal({ measureType: "Volume" });

    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(screen.getByText("Enter a valid volume")).toBeInTheDocument();
  });

  it("error message includes custom unit when exceeding max", () => {
    renderModal({ unit: "L" });

    fireEvent.change(screen.getByLabelText("Enter measurement (L)"), {
      target: { value: "999" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(screen.getByText("Maximum 50 L available")).toBeInTheDocument();
  });

  it("does not call onConfirm when validation fails", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(onConfirm).not.toHaveBeenCalled();
  });

  // ── Successful confirm ──────────────────────────────────────────────────────

  it("calls onConfirm with parsed number on valid input", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter measurement (kg)"), {
      target: { value: "25" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(onConfirm).toHaveBeenCalledWith(25);
  });

  it("calls onConfirm with decimal value", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter measurement (kg)"), {
      target: { value: "12.5" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(onConfirm).toHaveBeenCalledWith(12.5);
  });

  it("calls onConfirm when value equals remainingQuantity exactly", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter measurement (kg)"), {
      target: { value: "50" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(onConfirm).toHaveBeenCalledWith(50);
  });

  it("clears error after a valid confirm", () => {
    renderModal();

    // First trigger an error
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.getByText("Enter a valid measurement")).toBeInTheDocument();

    // Then enter valid value and confirm
    fireEvent.change(screen.getByLabelText("Enter measurement (kg)"), {
      target: { value: "10" }
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));

    expect(
      screen.queryByText("Enter a valid measurement")
    ).not.toBeInTheDocument();
  });

  // ── Cancel ──────────────────────────────────────────────────────────────────

  it("calls onClose when Cancel is clicked", () => {
    renderModal();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  // ── Enter key ───────────────────────────────────────────────────────────────

  it("calls onConfirm when Enter is pressed with valid value", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter measurement (kg)"), {
      target: { value: "20" }
    });
    fireEvent.keyDown(screen.getByLabelText("Enter measurement (kg)"), {
      key: "Enter",
      code: "Enter"
    });

    expect(onConfirm).toHaveBeenCalledWith(20);
  });

  it("shows validation error when Enter is pressed with empty input", () => {
    renderModal();

    fireEvent.keyDown(screen.getByLabelText("Enter measurement (kg)"), {
      key: "Enter",
      code: "Enter"
    });

    expect(screen.getByText("Enter a valid measurement")).toBeInTheDocument();
  });

  it("does not call onConfirm when a non-Enter key is pressed", () => {
    renderModal();

    fireEvent.change(screen.getByLabelText("Enter measurement (kg)"), {
      target: { value: "10" }
    });
    fireEvent.keyDown(screen.getByLabelText("Enter measurement (kg)"), {
      key: "Tab",
      code: "Tab"
    });

    expect(onConfirm).not.toHaveBeenCalled();
  });

  // ── State reset on reopen ───────────────────────────────────────────────────

  it("resets value and error when modal reopens", async () => {
    const { rerender } = renderModal();

    // Trigger an error
    fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.getByText("Enter a valid measurement")).toBeInTheDocument();

    // Close and reopen
    rerender(<MeasurementConfirmModal {...defaultProps} open={false} />);
    rerender(<MeasurementConfirmModal {...defaultProps} open={true} />);

    await waitFor(() => {
      expect(
        screen.queryByText("Enter a valid measurement")
      ).not.toBeInTheDocument();
      expect(screen.getByLabelText("Enter measurement (kg)")).toHaveValue(null);
    });
  });
});
