import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import OrderSummary from "../OrderSummary";
import { ROUTE_PLANS, ROUTE_SUBSCRIPTIONS } from "../../../constants/routes";

const mockMutateAsync = jest.fn();

jest.mock("../../../hooks/api/useSubscription", () => ({
  useCreateSubscription: () => ({
    mutateAsync: (...args: unknown[]) => mockMutateAsync(...args),
    isPending: false,
  }),
}));

const selectedPlan = {
  planId: "plan-1",
  name: "Standard Plan",
  price: 25000,
  currency: "RWF",
  billingCycle: "Per month",
  billingCycleId: "bc-1",
  durationValue: 1,
  durationUnit: "MONTH" as const,
  description: "Test description",
};

const withPlan = {
  preloadedState: {
    plans: {
      planList: [],
      planDetail: null,
      selectedPlanForCheckout: selectedPlan,
    },
  },
};

const withoutPlan = {
  preloadedState: {
    plans: {
      planList: [],
      planDetail: null,
      selectedPlanForCheckout: null,
    },
  },
};

const mockUseNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockUseNavigate,
}));

jest.mock("../../common/AnimatedContainer", () => {
  return function AnimatedContainer({
    children,
  }: {
    children: React.ReactNode;
  }) {
    return <div>{children}</div>;
  };
});

jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string, vars?: Record<string, string>) => {
      if (!vars) return fallback;
      return fallback.replace(
        /\{\{(\w+)\}\}/g,
        (_, k) => vars[k] ?? `{{${k}}}`,
      );
    },
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
  AlertBannerContext: React.createContext({ setAlert: jest.fn() }),
  localizedPath: (path: string) => path,
  BRAND_COLOR: "#6f49c9",
  BRAND_HOVER: "#5b36b0",
  isGraphQLHandledAlertError: () => false,
  ALERT_BANNER_CODE: {
    VALIDATION_ERROR: "VALIDATION_ERROR",
    INTERNAL_ERROR: "INTERNAL_ERROR",
    DUPLICATE_ERROR: "DUPLICATE_ERROR",
    SERVICE_UNAVAILABLE: "SERVICE_UNAVAILABLE",
  },
  ALERT_BANNER_CODE_SEVERITY: { ERROR: "error" },
}));

describe("OrderSummary", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockMutateAsync.mockResolvedValue({
      createSubscription: {
        code: "OK",
        subscriptionId: "sub-new",
      },
    });
  });

  describe("With plan selected", () => {
    it("renders page title and description", () => {
      renderWithProviders(<OrderSummary />, withPlan);
      expect(screen.getByText("Review subscription")).toBeInTheDocument();
      expect(
        screen.getByText(
          /Your subscription will be created as pending—you can complete payment from Your subscriptions/i,
        ),
      ).toBeInTheDocument();
    });

    it("renders primary action button", () => {
      renderWithProviders(<OrderSummary />, withPlan);
      expect(
        screen.getByRole("button", {
          name: /Create subscription and continue/i,
        }),
      ).toBeInTheDocument();
    });

    it("creates subscription and navigates to subscriptions page", async () => {
      const user = userEvent.setup();
      renderWithProviders(<OrderSummary />, withPlan);

      await user.click(
        screen.getByRole("button", {
          name: /Create subscription and continue/i,
        }),
      );

      await waitFor(() => {
        expect(mockMutateAsync).toHaveBeenCalledWith({
          planId: "plan-1",
          billingCycleId: "bc-1",
        });
      });
      await waitFor(() => {
        expect(mockUseNavigate).toHaveBeenCalledWith(ROUTE_SUBSCRIPTIONS);
      });
    });
  });

  describe("No plan data", () => {
    it("renders no plan selected message", () => {
      renderWithProviders(<OrderSummary />, withoutPlan);
      expect(screen.getByText("No plan selected")).toBeInTheDocument();
      expect(
        screen.getByText("Please select a plan to continue."),
      ).toBeInTheDocument();
    });

    it("renders browse plans button", () => {
      renderWithProviders(<OrderSummary />, withoutPlan);
      expect(
        screen.getByRole("button", { name: /browse plans/i }),
      ).toBeInTheDocument();
    });
  });

  describe("Back navigation", () => {
    it("navigates back to plans when back button is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<OrderSummary />, withPlan);

      const backButton = screen.getByRole("button", { name: /back to plans/i });
      await user.click(backButton);

      expect(mockUseNavigate).toHaveBeenCalledWith(ROUTE_PLANS);
    });
  });
});
