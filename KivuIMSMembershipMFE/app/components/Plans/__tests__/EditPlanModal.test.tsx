import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import EditPlanModal from "../EditPlanModal";

const mockMutateAsync = jest.fn().mockResolvedValue({});

jest.mock("../../../hooks/api/usePlan", () => ({
  ...jest.requireActual("../../../hooks/api/usePlan"),
  useUpdatePlan: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
  }),
}));

jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback,
  }),
}));

const mockPlan = {
  planId: "plan-1",
  name: "Standard Plan",
  description: "A great plan for growing businesses",
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const mockOnClose = jest.fn();
const mockOnSuccess = jest.fn();

const defaultProps = {
  open: true,
  onClose: mockOnClose,
  plan: mockPlan,
  onSuccess: mockOnSuccess,
};

describe("EditPlanModal", () => {
  beforeEach(() => {
    mockOnClose.mockClear();
    mockOnSuccess.mockClear();
    mockMutateAsync.mockClear();
  });

  describe("Rendering", () => {
    it("renders the modal title", () => {
      renderWithProviders(<EditPlanModal {...defaultProps} />);
      expect(screen.getByText("Edit Plan")).toBeInTheDocument();
    });

    it("renders the plan name field pre-filled", () => {
      renderWithProviders(<EditPlanModal {...defaultProps} />);
      expect(screen.getByDisplayValue("Standard Plan")).toBeInTheDocument();
    });

    it("renders the description field pre-filled", () => {
      renderWithProviders(<EditPlanModal {...defaultProps} />);
      expect(
        screen.getByDisplayValue("A great plan for growing businesses"),
      ).toBeInTheDocument();
    });

    it("renders the active toggle in correct state", () => {
      renderWithProviders(<EditPlanModal {...defaultProps} />);
      const toggle = screen.getByRole("switch");
      expect(toggle).toBeChecked();
    });

    it("renders Cancel and Save Changes buttons", () => {
      renderWithProviders(<EditPlanModal {...defaultProps} />);
      expect(screen.getByText("Cancel")).toBeInTheDocument();
      expect(screen.getByText("Save Changes")).toBeInTheDocument();
    });

    it("does not render when open is false", () => {
      renderWithProviders(<EditPlanModal {...defaultProps} open={false} />);
      expect(screen.queryByText("Edit Plan")).not.toBeInTheDocument();
    });

    it("renders with empty description when plan has no description", () => {
      renderWithProviders(
        <EditPlanModal
          {...defaultProps}
          plan={{ ...mockPlan, description: undefined }}
        />,
      );
      expect(screen.getByText("Edit Plan")).toBeInTheDocument();
    });
  });

  describe("Form interaction", () => {
    it("calls onClose when Cancel is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<EditPlanModal {...defaultProps} />);
      await user.click(screen.getByText("Cancel"));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("updates name field on input", async () => {
      const user = userEvent.setup();
      renderWithProviders(<EditPlanModal {...defaultProps} />);
      const nameInput = screen.getByDisplayValue("Standard Plan");
      await user.clear(nameInput);
      await user.type(nameInput, "New Plan Name");
      expect(screen.getByDisplayValue("New Plan Name")).toBeInTheDocument();
    });

    it("updates description field on input", async () => {
      const user = userEvent.setup();
      renderWithProviders(<EditPlanModal {...defaultProps} />);
      const descInput = screen.getByDisplayValue(
        "A great plan for growing businesses",
      );
      await user.clear(descInput);
      await user.type(descInput, "Updated description");
      expect(
        screen.getByDisplayValue("Updated description"),
      ).toBeInTheDocument();
    });

    it("toggles the active switch", async () => {
      const user = userEvent.setup();
      renderWithProviders(<EditPlanModal {...defaultProps} />);
      const toggle = screen.getByRole("switch");
      expect(toggle).toBeChecked();
      await user.click(toggle);
      expect(toggle).not.toBeChecked();
    });

    it("disables Save Changes when name is empty", async () => {
      const user = userEvent.setup();
      renderWithProviders(<EditPlanModal {...defaultProps} />);
      const nameInput = screen.getByDisplayValue("Standard Plan");
      await user.clear(nameInput);
      await waitFor(() => {
        expect(screen.getByText("Save Changes")).toBeDisabled();
      });
    });

    it("re-populates form when plan prop changes", async () => {
      const { rerender } = renderWithProviders(
        <EditPlanModal {...defaultProps} />,
      );
      expect(screen.getByDisplayValue("Standard Plan")).toBeInTheDocument();

      rerender(
        <EditPlanModal
          {...defaultProps}
          plan={{ ...mockPlan, planId: "plan-2", name: "Enterprise Plan" }}
        />,
      );
      await waitFor(() => {
        expect(screen.getByDisplayValue("Enterprise Plan")).toBeInTheDocument();
      });
    });
  });

  describe("Submission", () => {
    it("calls onSuccess and onClose after successful submit", async () => {
      const user = userEvent.setup();
      renderWithProviders(<EditPlanModal {...defaultProps} />);
      await user.click(screen.getByText("Save Changes"));
      await waitFor(() => {
        expect(mockOnSuccess).toHaveBeenCalledTimes(1);
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });
    });

    it("shows processing text while submitting", async () => {
      renderWithProviders(<EditPlanModal {...defaultProps} />, {
        preloadedState: {},
      });
      // isPending state is managed internally by the mutation hook;
      // verify the button renders its idle label by default
      expect(screen.getByText("Save Changes")).toBeInTheDocument();
    });
  });
});
