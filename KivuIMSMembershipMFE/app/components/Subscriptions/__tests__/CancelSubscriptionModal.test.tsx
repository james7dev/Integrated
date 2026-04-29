import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import CancelSubscriptionModal from "../CancelSubscriptionModal";
import type { Subscription } from "../../../Graphql/types/subscription";

const mockMutateAsync = jest.fn().mockResolvedValue(undefined);
jest.mock("../../../hooks/api/useSubscription", () => ({
  useCancelSubscription: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
  }),
}));

jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string, vars?: Record<string, string>) => {
      if (!vars) return fallback;
      return fallback.replace(
        /\{\{(\w+)\}\}/g,
        (_, k) => vars[k] ?? `{{${k}}}`,
      );
    },
  }),
}));

const mockSubscription: Subscription = {
  subscriptionId: "sub-1",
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

describe("CancelSubscriptionModal", () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  describe("Rendering", () => {
    it("renders modal when open is true", () => {
      renderWithProviders(
        <CancelSubscriptionModal
          open={true}
          onClose={mockOnClose}
          subscription={mockSubscription}
        />,
      );
      const cancelTexts = screen.getAllByText("Cancel subscription");
      expect(cancelTexts.length).toBeGreaterThan(0);
    });

    it("does not render modal when open is false", () => {
      renderWithProviders(
        <CancelSubscriptionModal
          open={false}
          onClose={mockOnClose}
          subscription={mockSubscription}
        />,
      );
      expect(screen.queryByText("Cancel subscription")).not.toBeInTheDocument();
    });

    it("renders subscription end date in alert", () => {
      renderWithProviders(
        <CancelSubscriptionModal
          open={true}
          onClose={mockOnClose}
          subscription={mockSubscription}
        />,
      );
      const expectedDate = new Date(
        mockSubscription.subscriptionEndsAt,
      ).toLocaleDateString();
      expect(
        screen.getByText(
          new RegExp(
            `Your subscription will remain active until ${expectedDate}`,
            "i",
          ),
        ),
      ).toBeInTheDocument();
    });

    it("renders confirmation message", () => {
      renderWithProviders(
        <CancelSubscriptionModal
          open={true}
          onClose={mockOnClose}
          subscription={mockSubscription}
        />,
      );
      expect(
        screen.getByText(/Are you sure you want to cancel this subscription/i),
      ).toBeInTheDocument();
    });

    it("renders Keep subscription button", () => {
      renderWithProviders(
        <CancelSubscriptionModal
          open={true}
          onClose={mockOnClose}
          subscription={mockSubscription}
        />,
      );
      expect(
        screen.getByRole("button", { name: /keep subscription/i }),
      ).toBeInTheDocument();
    });

    it("renders Cancel subscription button", () => {
      renderWithProviders(
        <CancelSubscriptionModal
          open={true}
          onClose={mockOnClose}
          subscription={mockSubscription}
        />,
      );
      expect(
        screen.getByRole("button", { name: /cancel subscription/i }),
      ).toBeInTheDocument();
    });
  });

  describe("Interactions", () => {
    it("calls onClose when Keep subscription button is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <CancelSubscriptionModal
          open={true}
          onClose={mockOnClose}
          subscription={mockSubscription}
        />,
      );

      const keepButton = screen.getByRole("button", {
        name: /keep subscription/i,
      });
      await user.click(keepButton);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when Cancel subscription button is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <CancelSubscriptionModal
          open={true}
          onClose={mockOnClose}
          subscription={mockSubscription}
        />,
      );

      const cancelButton = screen.getByRole("button", {
        name: /cancel subscription/i,
      });
      await user.click(cancelButton);

      // Component calls cancelSubscription.mutateAsync then onClose on success
      await waitFor(
        () => {
          expect(mockOnClose).toHaveBeenCalled();
        },
        { timeout: 2000 },
      );
    });
  });
});
