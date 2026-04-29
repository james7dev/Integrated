import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import ActivateSubscriptionModal from "../ActivateSubscriptionModal";

// ─── Navigation ───────────────────────────────────────────────────────────────
const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

// ─── i18n / common ────────────────────────────────────────────────────────────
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
  localizedPath: (path: string) => path,
}));

// ─── Routes ───────────────────────────────────────────────────────────────────
jest.mock("../../../constants/routes", () => ({
  ROUTE_ORDER_SUMMARY: "/order-summary",
}));

// ─── Fixtures ─────────────────────────────────────────────────────────────────
const mockSubscription = {
  subscriptionId: "sub-1",
  planId: "plan-1",
  planName: "Premium Plan",
  priceAmount: 9900,
  priceCurrency: "RWF",
  billingCycleCode: "MONTHLY",
  billingCycleId: "cycle-1",
  isActive: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const mockOnClose = jest.fn();

const defaultProps = {
  open: true,
  onClose: mockOnClose,
  subscription: mockSubscription,
};

/**
 * Matches a <p> element whose full text content (across all child nodes)
 * satisfies the given regex. Scoping to <p> prevents false matches on
 * ancestor containers (body, dialog, div) that also contain the text.
 * Needed because the description renders as text + <strong> + text,
 * which splits across multiple DOM nodes.
 */
const byFullText =
  (pattern: RegExp) => (_: string, element: Element | null) => {
    if (!element || element.tagName !== "P") return false;
    return pattern.test(element.textContent ?? "");
  };

// ─── Tests ────────────────────────────────────────────────────────────────────
describe("ActivateSubscriptionModal", () => {
  beforeEach(() => {
    mockOnClose.mockClear();
    mockNavigate.mockClear();
  });

  // ── Rendering ──────────────────────────────────────────────────────────────
  describe("Rendering", () => {
    it("renders the modal title", () => {
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      expect(screen.getByText("Activate subscription")).toBeInTheDocument();
    });

    it("renders the plan name in the description", () => {
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      expect(
        screen.getByText(
          byFullText(
            /Complete payment to activate your subscription to Premium Plan\./i,
          ),
        ),
      ).toBeInTheDocument();
    });

    it("renders the plan name bold in the description", () => {
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      const strong = screen.getByText("Premium Plan");
      expect(strong.tagName).toBe("STRONG");
    });

    it("falls back to planId when planName is absent", () => {
      renderWithProviders(
        <ActivateSubscriptionModal
          {...defaultProps}
          subscription={{ ...mockSubscription, planName: undefined }}
        />,
      );
      expect(
        screen.getByText(
          byFullText(
            /Complete payment to activate your subscription to plan-1\./i,
          ),
        ),
      ).toBeInTheDocument();
    });

    it("renders the payment options description", () => {
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      expect(
        screen.getByText(/MTN Momo, Airtel Money, card, PayPal/i),
      ).toBeInTheDocument();
    });

    it("renders Cancel and Continue to payment buttons", () => {
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      expect(screen.getByText("Cancel")).toBeInTheDocument();
      expect(screen.getByText("Continue to payment")).toBeInTheDocument();
    });

    it("does not render when open is false", () => {
      renderWithProviders(
        <ActivateSubscriptionModal {...defaultProps} open={false} />,
      );
      expect(
        screen.queryByText("Activate subscription"),
      ).not.toBeInTheDocument();
    });
  });

  // ── Interactions ───────────────────────────────────────────────────────────
  describe("Interactions", () => {
    it("calls onClose when Cancel is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      await user.click(screen.getByText("Cancel"));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("calls onClose when the dialog backdrop is closed", async () => {
      const user = userEvent.setup();
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      await user.keyboard("{Escape}");
      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });
    });
  });

  // ── Navigation ─────────────────────────────────────────────────────────────
  describe("Navigation", () => {
    it("calls onClose then navigates to order summary on Continue to payment", async () => {
      const user = userEvent.setup();
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      await user.click(screen.getByText("Continue to payment"));
      expect(mockOnClose).toHaveBeenCalledTimes(1);
      expect(mockNavigate).toHaveBeenCalledWith(
        "/order-summary",
        expect.objectContaining({
          state: expect.objectContaining({ plan: expect.any(Object) }),
        }),
      );
    });

    it("navigates with the correct plan shape derived from the subscription", async () => {
      const user = userEvent.setup();
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      await user.click(screen.getByText("Continue to payment"));
      expect(mockNavigate).toHaveBeenCalledWith("/order-summary", {
        state: {
          plan: {
            planId: "plan-1",
            name: "Premium Plan",
            price: 9900,
            currency: "RWF",
            billingCycle: "MONTHLY",
            billingCycleId: "cycle-1",
            durationValue: undefined,
            durationUnit: undefined,
            description: undefined,
          },
        },
      });
    });

    it("uses planId as plan name when planName is absent", async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <ActivateSubscriptionModal
          {...defaultProps}
          subscription={{ ...mockSubscription, planName: undefined }}
        />,
      );
      await user.click(screen.getByText("Continue to payment"));
      expect(mockNavigate).toHaveBeenCalledWith(
        "/order-summary",
        expect.objectContaining({
          state: expect.objectContaining({
            plan: expect.objectContaining({ name: "Plan plan-1" }),
          }),
        }),
      );
    });

    it("defaults price to 0 when priceAmount is absent", async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <ActivateSubscriptionModal
          {...defaultProps}
          subscription={{ ...mockSubscription, priceAmount: undefined }}
        />,
      );
      await user.click(screen.getByText("Continue to payment"));
      expect(mockNavigate).toHaveBeenCalledWith(
        "/order-summary",
        expect.objectContaining({
          state: expect.objectContaining({
            plan: expect.objectContaining({ price: 0 }),
          }),
        }),
      );
    });

    it("defaults currency to RWF when priceCurrency is absent", async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <ActivateSubscriptionModal
          {...defaultProps}
          subscription={{ ...mockSubscription, priceCurrency: undefined }}
        />,
      );
      await user.click(screen.getByText("Continue to payment"));
      expect(mockNavigate).toHaveBeenCalledWith(
        "/order-summary",
        expect.objectContaining({
          state: expect.objectContaining({
            plan: expect.objectContaining({ currency: "RWF" }),
          }),
        }),
      );
    });

    it("defaults billingCycle to 'month' when billingCycleCode is absent", async () => {
      const user = userEvent.setup();
      renderWithProviders(
        <ActivateSubscriptionModal
          {...defaultProps}
          subscription={{ ...mockSubscription, billingCycleCode: undefined }}
        />,
      );
      await user.click(screen.getByText("Continue to payment"));
      expect(mockNavigate).toHaveBeenCalledWith(
        "/order-summary",
        expect.objectContaining({
          state: expect.objectContaining({
            plan: expect.objectContaining({ billingCycle: "month" }),
          }),
        }),
      );
    });
  });
});
