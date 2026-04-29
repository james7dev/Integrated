import React from "react";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../../test-utils";
import "@testing-library/jest-dom";
import SubscriptionCard from "../SubscriptionCard";
import { Subscription } from "../types/subscriptionTypes";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback,
  }),
  BRAND_COLOR: "#6f49c9",
  BRAND_HOVER: "#5b36b0",
}));

const mockSubscription: Subscription = {
  subscriptionId: "sub-1",
  companyId: "company-1",
  planId: "plan-1",
  billingCycleId: "monthly",
  priceAmount: 25000,
  priceCurrency: "RWF",
  status: "ACTIVE",
  subscriptionStartsAt: new Date().toISOString(),
  subscriptionEndsAt: new Date(
    Date.now() + 30 * 24 * 60 * 60 * 1000,
  ).toISOString(),
  nextBillingAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  cancelAtPeriodEnd: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("SubscriptionCard", () => {
  describe("Rendering", () => {
    it("renders plan name when provided", () => {
      renderWithProviders(
        <SubscriptionCard
          subscription={mockSubscription}
          planName="Standard Plan"
        />,
      );
      expect(screen.getByText("Standard Plan")).toBeInTheDocument();
    });

    it("renders price and currency", () => {
      renderWithProviders(<SubscriptionCard subscription={mockSubscription} />);
      expect(screen.getByText(/25,000/)).toBeInTheDocument();
      expect(screen.getByText(/RWF/)).toBeInTheDocument();
    });

    it("renders subscription status", () => {
      renderWithProviders(<SubscriptionCard subscription={mockSubscription} />);
      expect(screen.getByText(/Active/i)).toBeInTheDocument();
    });

    it("renders start date", () => {
      renderWithProviders(<SubscriptionCard subscription={mockSubscription} />);
      expect(screen.getByText(/Start Date/i)).toBeInTheDocument();
    });

    it("renders end date", () => {
      renderWithProviders(<SubscriptionCard subscription={mockSubscription} />);
      expect(screen.getByText(/End Date/i)).toBeInTheDocument();
    });
  });

  describe("Features", () => {
    const mockFeatures = [
      { name: "Feature 1", included: true },
      { name: "Feature 2", included: false },
    ];

    it("renders features when provided", () => {
      renderWithProviders(
        <SubscriptionCard
          subscription={mockSubscription}
          features={mockFeatures}
        />,
      );
      expect(screen.getByText("Feature 1")).toBeInTheDocument();
      expect(screen.getByText("Feature 2")).toBeInTheDocument();
    });

    it("does not render features section when not provided", () => {
      renderWithProviders(<SubscriptionCard subscription={mockSubscription} />);
      expect(screen.queryByText(/Features included/i)).not.toBeInTheDocument();
    });
  });

  describe("Primary subscription", () => {
    it("applies primary styling when isPrimary is true", () => {
      const { container } = renderWithProviders(
        <SubscriptionCard subscription={mockSubscription} isPrimary={true} />,
      );
      const card = container.querySelector('[class*="MuiCard-root"]');
      expect(card).toBeInTheDocument();
    });
  });

  describe("Status variations", () => {
    it("renders EXPIRED status correctly", () => {
      const expiredSubscription: Subscription = {
        ...mockSubscription,
        status: "EXPIRED",
      };
      renderWithProviders(
        <SubscriptionCard subscription={expiredSubscription} />,
      );
      expect(screen.getByText(/Expired/i)).toBeInTheDocument();
    });

    it("renders CANCELLED status correctly", () => {
      const cancelledSubscription: Subscription = {
        ...mockSubscription,
        status: "CANCELLED",
      };
      renderWithProviders(
        <SubscriptionCard subscription={cancelledSubscription} />,
      );
      expect(screen.getByText(/Cancelled/i)).toBeInTheDocument();
    });

    it("renders PAST_DUE status correctly", () => {
      const pastDueSubscription: Subscription = {
        ...mockSubscription,
        status: "PAST_DUE",
      };
      renderWithProviders(
        <SubscriptionCard subscription={pastDueSubscription} />,
      );
      expect(screen.getByText(/Past due/i)).toBeInTheDocument();
    });
  });

  describe("Free tier", () => {
    it("renders free tier correctly when price is 0", () => {
      const freeSubscription: Subscription = {
        ...mockSubscription,
        priceAmount: 0,
        billingCycleId: undefined,
      };
      renderWithProviders(<SubscriptionCard subscription={freeSubscription} />);
      expect(screen.getByText(/Free tier/i)).toBeInTheDocument();
    });
  });

  describe("Cancel functionality", () => {
    it("shows cancel button for active non-primary subscription", () => {
      const nonPrimarySubscription: Subscription = {
        ...mockSubscription,
        status: "ACTIVE",
        cancelAtPeriodEnd: false,
      };
      renderWithProviders(
        <SubscriptionCard
          subscription={nonPrimarySubscription}
          isPrimary={false}
          onCancel={jest.fn()}
        />,
      );
      expect(
        screen.getByRole("button", { name: /cancel subscription/i }),
      ).toBeInTheDocument();
    });

    it("does not show cancel button for primary subscription", () => {
      renderWithProviders(
        <SubscriptionCard
          subscription={mockSubscription}
          isPrimary={true}
          onCancel={jest.fn()}
        />,
      );
      expect(
        screen.queryByRole("button", { name: /cancel subscription/i }),
      ).not.toBeInTheDocument();
    });

    it("shows cancellation warning when cancelAtPeriodEnd is true", () => {
      const cancelledSubscription: Subscription = {
        ...mockSubscription,
        cancelAtPeriodEnd: true,
      };
      renderWithProviders(
        <SubscriptionCard subscription={cancelledSubscription} />,
      );
      expect(
        screen.getByText(/This subscription will cancel on/i),
      ).toBeInTheDocument();
    });
  });

  describe("Next billing date", () => {
    it("renders next billing date when available", () => {
      renderWithProviders(<SubscriptionCard subscription={mockSubscription} />);
      expect(screen.getByText(/Next Billing/i)).toBeInTheDocument();
    });
  });

  describe("Renew subscription", () => {
    it("shows renew button for expired subscription", () => {
      const expiredSubscription: Subscription = {
        ...mockSubscription,
        status: "EXPIRED",
      };
      renderWithProviders(
        <SubscriptionCard subscription={expiredSubscription} />,
      );
      expect(
        screen.getByRole("button", { name: /renew subscription/i }),
      ).toBeInTheDocument();
    });
  });

  describe("Primary subscription indicator", () => {
    it("shows active subscription indicator for primary subscription", () => {
      renderWithProviders(
        <SubscriptionCard subscription={mockSubscription} isPrimary={true} />,
      );
      expect(
        screen.getByText(/This is your active subscription/i),
      ).toBeInTheDocument();
    });
  });
});
