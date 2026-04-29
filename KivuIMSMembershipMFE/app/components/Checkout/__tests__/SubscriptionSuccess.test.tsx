import React from "react";
import { screen } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import SubscriptionSuccess from "../SubscriptionSuccess";
import { ROUTE_SUBSCRIPTIONS } from "../../../constants/routes";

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
    t: (_key: string, fallback: string) => fallback,
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
  localizedPath: (path: string) => path,
  BRAND_COLOR: "#6f49c9",
  BRAND_HOVER: "#5b36b0",
  PAGE_ROUTE_HOMEPAGE: "/",
}));

const mockPlanData = {
  planId: "plan-1",
  name: "Standard Plan",
  price: 25000,
  currency: "RWF",
  billingCycle: "Per month",
};

const mockPlanDataWithDuration = {
  ...mockPlanData,
  durationValue: 1,
  durationUnit: "MONTH" as const,
};

const withPlan = {
  preloadedState: {
    plans: { selectedPlanForCheckout: mockPlanData },
  },
};

const withPlanAndDuration = {
  preloadedState: {
    plans: { selectedPlanForCheckout: mockPlanDataWithDuration },
  },
};

const withoutPlan = {
  preloadedState: {
    plans: { selectedPlanForCheckout: null },
  },
};

describe("SubscriptionSuccess", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Rendering", () => {
    it("renders success title", () => {
      renderWithProviders(<SubscriptionSuccess />, withPlan);
      expect(screen.getByText(/Subscription successful!/i)).toBeInTheDocument();
    });

    it("renders success subtitle", () => {
      renderWithProviders(<SubscriptionSuccess />, withPlan);
      expect(
        screen.getByText(/Your subscription has been activated/i),
      ).toBeInTheDocument();
    });

    it("renders thank you message", () => {
      renderWithProviders(<SubscriptionSuccess />, withPlan);
      expect(
        screen.getByText(/Thank you for subscribing/i),
      ).toBeInTheDocument();
    });

    it("renders subscription details heading", () => {
      renderWithProviders(<SubscriptionSuccess />, withPlan);
      expect(screen.getByText(/Subscription details/i)).toBeInTheDocument();
    });

    it("renders plan name in details", () => {
      renderWithProviders(<SubscriptionSuccess />, withPlan);
      expect(screen.getByText("Standard Plan")).toBeInTheDocument();
    });

    it("renders amount in details", () => {
      renderWithProviders(<SubscriptionSuccess />, withPlan);
      expect(screen.getByText(/25,000/)).toBeInTheDocument();
      expect(screen.getByText(/RWF/)).toBeInTheDocument();
    });

    it("renders active status in details", () => {
      renderWithProviders(<SubscriptionSuccess />, withPlan);
      expect(screen.getByText("Active")).toBeInTheDocument();
    });

    it("renders what's next section", () => {
      renderWithProviders(<SubscriptionSuccess />, withPlan);
      expect(screen.getByText(/What's next/i)).toBeInTheDocument();
    });

    it("renders next steps items", () => {
      renderWithProviders(<SubscriptionSuccess />, withPlan);
      expect(screen.getByText(/Access your subscription/i)).toBeInTheDocument();
      expect(screen.getByText(/Explore premium features/i)).toBeInTheDocument();
      expect(screen.getByText(/Get support/i)).toBeInTheDocument();
    });

    it("renders view subscriptions button", () => {
      renderWithProviders(<SubscriptionSuccess />, withPlan);
      expect(
        screen.getByRole("button", { name: /View my subscriptions/i }),
      ).toBeInTheDocument();
    });

    it("renders back to home button", () => {
      renderWithProviders(<SubscriptionSuccess />, withPlan);
      expect(
        screen.getByRole("button", { name: /Back to home/i }),
      ).toBeInTheDocument();
    });
  });

  describe("With duration data", () => {
    it("renders valid from date range when duration is provided", () => {
      renderWithProviders(<SubscriptionSuccess />, withPlanAndDuration);
      expect(screen.getByText(/Valid from/i)).toBeInTheDocument();
    });
  });

  describe("Without plan data", () => {
    it("still renders the success title without plan data", () => {
      renderWithProviders(<SubscriptionSuccess />, withoutPlan);
      expect(screen.getByText(/Subscription successful!/i)).toBeInTheDocument();
    });

    it("does not render subscription details section without plan data", () => {
      renderWithProviders(<SubscriptionSuccess />, withoutPlan);
      expect(
        screen.queryByText(/Subscription details/i),
      ).not.toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("navigates to subscriptions page when view subscriptions button is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<SubscriptionSuccess />, withPlan);

      const viewButton = screen.getByRole("button", {
        name: /View my subscriptions/i,
      });
      await user.click(viewButton);

      expect(mockUseNavigate).toHaveBeenCalledWith(ROUTE_SUBSCRIPTIONS);
    });

    it("navigates to home when back to home button is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<SubscriptionSuccess />, withPlan);

      const homeButton = screen.getByRole("button", {
        name: /Back to home/i,
      });
      await user.click(homeButton);

      expect(mockUseNavigate).toHaveBeenCalledWith("/");
    });
  });
});
