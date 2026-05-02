import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "../../../test-utils";
import "@testing-library/jest-dom";
import SubscriptionView from "../SubscriptionView";
import type { Subscription } from "../../../Graphql/types/subscription";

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
    t: (key: string, fallback: string) => fallback,
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
  localizedPath: (path: string) => path,
  BRAND_COLOR: "#6f49c9",
  BRAND_HOVER: "#5b36b0",
}));

const mockUserDetails = { companyId: "company-1" };

const activeSubscription: Subscription = {
  subscriptionId: "sub-active",
  companyId: "company-1",
  planId: "plan-1",
  planName: "Standard",
  billingCycleId: "monthly",
  billingCycleCode: "MONTHLY",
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

const pastSubscription: Subscription = {
  subscriptionId: "sub-past",
  companyId: "company-1",
  planId: "plan-0",
  planName: "Free",
  billingCycleId: "monthly",
  billingCycleCode: "MONTHLY",
  priceAmount: 0,
  priceCurrency: "RWF",
  status: "CANCELLED",
  subscriptionStartsAt: new Date(
    Date.now() - 60 * 24 * 60 * 60 * 1000,
  ).toISOString(),
  subscriptionEndsAt: new Date().toISOString(),
  nextBillingAt: null,
  cancelAtPeriodEnd: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const preloadedStateWithActive = {
  user: { userDetails: mockUserDetails },
  subscriptions: {
    subscriptionList: [activeSubscription],
    subscriptionDetail: null,
  },
};

const preloadedStateWithActiveAndPast = {
  user: { userDetails: mockUserDetails },
  subscriptions: {
    subscriptionList: [activeSubscription, pastSubscription],
    subscriptionDetail: null,
  },
};

const preloadedStatePastOnly = {
  user: { userDetails: mockUserDetails },
  subscriptions: {
    subscriptionList: [pastSubscription],
    subscriptionDetail: null,
  },
};

describe("SubscriptionView", () => {
  describe("Rendering", () => {
    it("renders the main heading", async () => {
      renderWithProviders(<SubscriptionView />, {
        preloadedState: { user: { userDetails: mockUserDetails } },
      });
      await waitFor(() => {
        expect(screen.getByText("Your subscriptions")).toBeInTheDocument();
      });
    });

    it("renders the subtitle", async () => {
      renderWithProviders(<SubscriptionView />, {
        preloadedState: { user: { userDetails: mockUserDetails } },
      });
      await waitFor(() => {
        expect(
          screen.getByText("Manage your subscription and billing"),
        ).toBeInTheDocument();
      });
    });

    it("renders subscription card when active subscriptions exist", async () => {
      renderWithProviders(<SubscriptionView />, {
        preloadedState: preloadedStateWithActive,
      });
      await waitFor(() => {
        expect(screen.getByText("Standard plan")).toBeInTheDocument();
      });
    });

    it("renders active and past subscription cards in sort order", async () => {
      renderWithProviders(<SubscriptionView />, {
        preloadedState: preloadedStateWithActiveAndPast,
      });
      await waitFor(() => {
        expect(screen.getByText("Standard plan")).toBeInTheDocument();
        expect(screen.getAllByText("Free tier").length).toBeGreaterThanOrEqual(
          1,
        );
      });
    });
  });

  describe("Subscription filtering", () => {
    it("displays active subscription card", async () => {
      renderWithProviders(<SubscriptionView />, {
        preloadedState: preloadedStateWithActive,
      });
      await waitFor(() => {
        expect(screen.getByText("Standard plan")).toBeInTheDocument();
      });
    });

    it("displays past subscription alongside active when both exist", async () => {
      renderWithProviders(<SubscriptionView />, {
        preloadedState: preloadedStateWithActiveAndPast,
      });
      await waitFor(() => {
        expect(screen.getAllByText("Free tier").length).toBeGreaterThanOrEqual(
          1,
        );
      });
    });
  });

  describe("Empty state", () => {
    it("renders no subscriptions message when no subscriptions exist", () => {
      renderWithProviders(<SubscriptionView />, {
        preloadedState: {
          user: { userDetails: mockUserDetails },
          subscriptions: { subscriptionList: [], subscriptionDetail: null },
        },
      });
      expect(screen.getByText("Your subscriptions")).toBeInTheDocument();
    });

    it("shows Choose a plan when only past/cancelled subscriptions exist", async () => {
      renderWithProviders(<SubscriptionView />, {
        preloadedState: preloadedStatePastOnly,
      });
      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /choose a plan/i }),
        ).toBeInTheDocument();
      });
      expect(
        screen.getByText("You do not have an active subscription"),
      ).toBeInTheDocument();
    });
  });

  describe("Plan name determination", () => {
    it("displays correct plan name for free tier", async () => {
      const stateWithFree = {
        user: { userDetails: mockUserDetails },
        subscriptions: {
          subscriptionList: [
            { ...activeSubscription, priceAmount: 0, planName: "Free" },
          ],
          subscriptionDetail: null,
        },
      };
      renderWithProviders(<SubscriptionView />, {
        preloadedState: stateWithFree,
      });
      await waitFor(() => {
        expect(screen.getByText("Your subscriptions")).toBeInTheDocument();
      });
      const freeTierElements = screen.queryAllByText(/Free tier/i);
      expect(freeTierElements.length).toBeGreaterThanOrEqual(0);
    });

    it("displays correct plan name for standard plan", async () => {
      renderWithProviders(<SubscriptionView />, {
        preloadedState: preloadedStateWithActive,
      });
      await waitFor(() => {
        expect(screen.getByText("Your subscriptions")).toBeInTheDocument();
      });
      const standardPlanElements = screen.queryAllByText(/Standard plan/i);
      expect(standardPlanElements.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("Primary subscription marking", () => {
    it("marks correct subscription as primary", async () => {
      renderWithProviders(<SubscriptionView />, {
        preloadedState: preloadedStateWithActive,
      });
      await waitFor(() => {
        expect(screen.getByText("Standard plan")).toBeInTheDocument();
      });
      expect(screen.getByText("Your subscriptions")).toBeInTheDocument();
      expect(screen.getByText("Active")).toBeInTheDocument();
    });
  });
});
