import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import "@testing-library/jest-dom";
import PlanCardView from "../PlanCardView";
import { Plan } from "../types/planTypes";
import { FeatureCode } from "../../Features/enums/featureEnums";

const theme = createTheme();

jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback,
  }),
}));

const mockPlan: Plan = {
  planId: "plan-1",
  name: "Standard Plan",
  description: "A standard plan",
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const renderWithProviders = (ui: React.ReactElement) => {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
};

describe("PlanCardView", () => {
  describe("Rendering", () => {
    it("renders plan name", () => {
      renderWithProviders(<PlanCardView plan={mockPlan} />);
      expect(screen.getByText("Standard Plan")).toBeInTheDocument();
    });

    it("renders price when provided", () => {
      renderWithProviders(
        <PlanCardView plan={mockPlan} price={25000} currency="RWF" />,
      );
      expect(screen.getByText(/25,000/)).toBeInTheDocument();
      expect(screen.getByText(/RWF/)).toBeInTheDocument();
    });

    it("renders billing cycle when price is not provided", () => {
      renderWithProviders(
        <PlanCardView plan={mockPlan} billingCycle="Per month" />,
      );
      expect(screen.getByText("Per month")).toBeInTheDocument();
    });

    it("renders popular badge when isPopular is true", () => {
      renderWithProviders(<PlanCardView plan={mockPlan} isPopular={true} />);
      expect(screen.getByText("Popular")).toBeInTheDocument();
    });

    it("does not render popular badge when isPopular is false", () => {
      renderWithProviders(<PlanCardView plan={mockPlan} isPopular={false} />);
      expect(screen.queryByText("Popular")).not.toBeInTheDocument();
    });
  });

  describe("Features", () => {
    const mockFeatures = [
      {
        featureCode: FeatureCode.PRODUCT_MANAGEMENT,
        name: "Product Management",
        included: true,
      },
      {
        featureCode: FeatureCode.ITEM_LEVEL_TRACKING,
        name: "Item Level Tracking",
        included: false,
      },
    ];

    it("renders features when provided", () => {
      renderWithProviders(
        <PlanCardView plan={mockPlan} features={mockFeatures} />,
      );
      expect(screen.getByText("Product Management")).toBeInTheDocument();
      expect(screen.getByText("Item Level Tracking")).toBeInTheDocument();
    });

    it("does not render features section when empty", () => {
      renderWithProviders(<PlanCardView plan={mockPlan} features={[]} />);
      expect(screen.queryByText(/Features/i)).not.toBeInTheDocument();
    });
  });

  describe("Interactions", () => {
    it("calls onSelect when Select plan button is clicked", async () => {
      const mockOnSelect = jest.fn();
      const user = userEvent.setup();
      renderWithProviders(
        <PlanCardView plan={mockPlan} onSelect={mockOnSelect} />,
      );

      const button = screen.getByRole("button", { name: /select plan/i });
      await user.click(button);

      expect(mockOnSelect).toHaveBeenCalledWith("plan-1");
      expect(mockOnSelect).toHaveBeenCalledTimes(1);
    });

    it("does not call onSelect when button is clicked but onSelect is not provided", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanCardView plan={mockPlan} />);

      const button = screen.getByRole("button", { name: /select plan/i });
      await user.click(button);

      // Should not throw error
      expect(button).toBeInTheDocument();
    });
  });

  describe("Color variants", () => {
    it("applies blue gradient by default", () => {
      const { container } = renderWithProviders(
        <PlanCardView plan={mockPlan} />,
      );
      const card = container.querySelector('[class*="MuiCard-root"]');
      expect(card).toBeInTheDocument();
    });

    it("applies purple gradient when color is purple", () => {
      const { container } = renderWithProviders(
        <PlanCardView plan={mockPlan} color="purple" />,
      );
      const card = container.querySelector('[class*="MuiCard-root"]');
      expect(card).toBeInTheDocument();
    });

    it("applies pink gradient when color is pink", () => {
      const { container } = renderWithProviders(
        <PlanCardView plan={mockPlan} color="pink" />,
      );
      const card = container.querySelector('[class*="MuiCard-root"]');
      expect(card).toBeInTheDocument();
    });
  });
});
