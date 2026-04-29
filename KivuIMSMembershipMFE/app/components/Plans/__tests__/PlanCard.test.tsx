import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import "@testing-library/jest-dom";
import PlanCard from "../PlanCard";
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

describe("PlanCard", () => {
  describe("Rendering", () => {
    it("renders plan name", () => {
      renderWithProviders(<PlanCard plan={mockPlan} />);
      expect(screen.getByText("Standard Plan")).toBeInTheDocument();
    });

    it("renders price when provided", () => {
      renderWithProviders(<PlanCard plan={mockPlan} price={25000} />);
      expect(screen.getByText(/25000/)).toBeInTheDocument();
    });

    it("renders billing cycle", () => {
      renderWithProviders(
        <PlanCard plan={mockPlan} billingCycle="PER MONTH" />,
      );
      expect(screen.getByText(/PER MONTH/i)).toBeInTheDocument();
    });

    it("renders popular badge when isPopular is true", () => {
      renderWithProviders(<PlanCard plan={mockPlan} isPopular={true} />);
      expect(screen.getByText("Popular")).toBeInTheDocument();
    });
  });

  describe("Features", () => {
    const mockFeatures = [
      {
        featureCode: FeatureCode.PRODUCT_MANAGEMENT,
        name: "Product Management",
        included: true,
      },
    ];

    it("renders features when provided", () => {
      renderWithProviders(<PlanCard plan={mockPlan} features={mockFeatures} />);
      expect(screen.getByText("Product Management")).toBeInTheDocument();
    });
  });

  describe("Interactions", () => {
    it("calls onSubscribe when Order now button is clicked", async () => {
      const mockOnSubscribe = jest.fn();
      const user = userEvent.setup();
      renderWithProviders(
        <PlanCard plan={mockPlan} onSubscribe={mockOnSubscribe} />,
      );

      // Find button by text content "Order now"
      const button = screen.getByRole("button", { name: /order now/i });
      await user.click(button);

      expect(mockOnSubscribe).toHaveBeenCalledWith("plan-1");
      expect(mockOnSubscribe).toHaveBeenCalledTimes(1);
    });

    it("does not call onSubscribe when button is clicked but onSubscribe is not provided", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PlanCard plan={mockPlan} />);

      const button = screen.getByRole("button", { name: /order now/i });
      await user.click(button);

      // Should not throw error
      expect(button).toBeInTheDocument();
    });
  });
});
