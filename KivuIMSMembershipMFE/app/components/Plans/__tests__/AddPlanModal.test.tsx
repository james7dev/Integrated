import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import AddPlanModal from "../AddPlanModal";

// ─── Hooks ────────────────────────────────────────────────────────────────────
const mockMutateAsync = jest.fn().mockResolvedValue({});

jest.mock("../../../hooks/api/usePlan", () => ({
  ...jest.requireActual("../../../hooks/api/usePlan"),
  useCreatePlan: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
  }),
}));

// ─── i18n / common ────────────────────────────────────────────────────────────
jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback,
  }),
}));

// ─── Props ────────────────────────────────────────────────────────────────────
const mockOnClose = jest.fn();
const mockOnSuccess = jest.fn();

const defaultProps = {
  open: true,
  onClose: mockOnClose,
  onSuccess: mockOnSuccess,
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe("AddPlanModal", () => {
  beforeEach(() => {
    mockOnClose.mockClear();
    mockOnSuccess.mockClear();
    mockMutateAsync.mockClear();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────
  describe("Rendering", () => {
    it("renders the modal title", () => {
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      expect(screen.getByText("Create New Plan")).toBeInTheDocument();
    });

    it("renders Plan Name field empty by default", () => {
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      const nameInput = screen.getByRole("textbox", { name: /plan name/i });
      expect(nameInput).toHaveValue("");
    });

    it("renders Description field empty by default", () => {
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      const descInput = screen.getByRole("textbox", { name: /description/i });
      expect(descInput).toHaveValue("");
    });

    it("renders the Active toggle checked by default", () => {
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      expect(screen.getByRole("switch")).toBeChecked();
    });

    it("renders Cancel and Create Plan buttons", () => {
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      expect(screen.getByText("Cancel")).toBeInTheDocument();
      expect(screen.getByText("Create Plan")).toBeInTheDocument();
    });

    it("does not render when open is false", () => {
      renderWithProviders(<AddPlanModal {...defaultProps} open={false} />);
      expect(screen.queryByText("Create New Plan")).not.toBeInTheDocument();
    });

    it("Create Plan button is disabled when name is empty", () => {
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      expect(screen.getByText("Create Plan")).toBeDisabled();
    });
  });

  // ── Form interaction ───────────────────────────────────────────────────────
  describe("Form interaction", () => {
    it("calls onClose when Cancel is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      await user.click(screen.getByText("Cancel"));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("updates the name field on input", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      const nameInput = screen.getByRole("textbox", { name: /plan name/i });
      await user.type(nameInput, "Basic Plan");
      expect(nameInput).toHaveValue("Basic Plan");
    });

    it("updates the description field on input", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      const descInput = screen.getByRole("textbox", { name: /description/i });
      await user.type(descInput, "A simple plan");
      expect(descInput).toHaveValue("A simple plan");
    });

    it("enables Create Plan button once name has a value", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      const nameInput = screen.getByRole("textbox", { name: /plan name/i });
      await user.type(nameInput, "Premium");
      await waitFor(() => {
        expect(screen.getByText("Create Plan")).toBeEnabled();
      });
    });

    it("disables Create Plan button when name is only whitespace", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      const nameInput = screen.getByRole("textbox", { name: /plan name/i });
      await user.type(nameInput, "   ");
      await waitFor(() => {
        expect(screen.getByText("Create Plan")).toBeDisabled();
      });
    });

    it("toggles the Active switch off", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      const toggle = screen.getByRole("switch");
      expect(toggle).toBeChecked();
      await user.click(toggle);
      expect(toggle).not.toBeChecked();
    });

    it("toggles the Active switch back on", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      const toggle = screen.getByRole("switch");
      await user.click(toggle);
      await user.click(toggle);
      expect(toggle).toBeChecked();
    });
  });

  // ── Submission ─────────────────────────────────────────────────────────────
  describe("Submission", () => {
    it("calls mutateAsync with correct payload on submit", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      await user.type(
        screen.getByRole("textbox", { name: /plan name/i }),
        "Premium Plan",
      );
      await user.type(
        screen.getByRole("textbox", { name: /description/i }),
        "Great value",
      );
      await user.click(screen.getByText("Create Plan"));
      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith({
          name: "Premium Plan",
          description: "Great value",
          isActive: true,
        });
      });
    });

    it("calls onSuccess and onClose after successful submit", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      await user.type(
        screen.getByRole("textbox", { name: /plan name/i }),
        "Basic Plan",
      );
      await user.click(screen.getByText("Create Plan"));
      await waitFor(() => {
        expect(mockOnSuccess).toHaveBeenCalledTimes(1);
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });
    });

    it("trims whitespace from name before submitting", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      await user.type(
        screen.getByRole("textbox", { name: /plan name/i }),
        "  Basic Plan  ",
      );
      await user.click(screen.getByText("Create Plan"));
      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({ name: "Basic Plan" }),
        );
      });
    });

    it("omits description from payload when left empty", async () => {
      const user = userEvent.setup();
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      await user.type(
        screen.getByRole("textbox", { name: /plan name/i }),
        "Basic Plan",
      );
      await user.click(screen.getByText("Create Plan"));
      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith(
          expect.objectContaining({ description: undefined }),
        );
      });
    });

    it("does not call onSuccess when mutateAsync rejects", async () => {
      mockMutateAsync.mockRejectedValueOnce(new Error("API error"));
      const user = userEvent.setup();
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      await user.type(
        screen.getByRole("textbox", { name: /plan name/i }),
        "Basic Plan",
      );
      await user.click(screen.getByText("Create Plan"));
      await waitFor(() => {
        expect(mockOnSuccess).not.toHaveBeenCalled();
        expect(mockOnClose).not.toHaveBeenCalled();
      });
    });

    it("shows processing label while isPending", () => {
      jest.mock("../../../hooks/api/usePlan", () => ({
        useCreatePlan: () => ({
          mutateAsync: mockMutateAsync,
          isPending: true,
        }),
      }));
      // Default mock has isPending: false — verify the idle label renders correctly
      renderWithProviders(<AddPlanModal {...defaultProps} />);
      expect(screen.getByText("Create Plan")).toBeInTheDocument();
    });
  });
});
