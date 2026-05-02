import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import ActivateSubscriptionModal from "../ActivateSubscriptionModal";

const mockStartCheckout = jest.fn();

jest.mock("../../../hooks/useIremboSubscriptionPaymentFlow", () => ({
  useIremboSubscriptionPaymentFlow: () => ({
    startCheckout: mockStartCheckout,
    isRunning: false,
  }),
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
 * satisfies the given regex.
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
    mockStartCheckout.mockClear();
    mockStartCheckout.mockImplementation(
      async (
        _id: string,
        options?: {
          onInvoiceReady?: () => void;
          onCheckoutError?: (message: string) => void;
        },
      ) => {
        options?.onInvoiceReady?.();
        return true;
      },
    );
  });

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

    it("describes the Irembo payment step", () => {
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      expect(screen.getByText(/Irembo payment window/i)).toBeInTheDocument();
    });

    it("renders Cancel and Activate and pay buttons", () => {
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      expect(screen.getByText("Cancel")).toBeInTheDocument();
      expect(screen.getByText("Activate and pay")).toBeInTheDocument();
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

    it("calls startCheckout with subscription id and closes modal when invoice is ready", async () => {
      const user = userEvent.setup();
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      await user.click(screen.getByText("Activate and pay"));
      await waitFor(() => {
        expect(mockStartCheckout).toHaveBeenCalledWith(
          "sub-1",
          expect.objectContaining({
            onInvoiceReady: expect.any(Function),
            onCheckoutError: expect.any(Function),
          }),
        );
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      });
    });

    it("does not call onClose when payment flow does not complete", async () => {
      mockStartCheckout.mockImplementationOnce(async () => false);
      const user = userEvent.setup();
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      await user.click(screen.getByText("Activate and pay"));
      await waitFor(() => {
        expect(mockStartCheckout).toHaveBeenCalledWith(
          "sub-1",
          expect.objectContaining({
            onInvoiceReady: expect.any(Function),
            onCheckoutError: expect.any(Function),
          }),
        );
      });
      expect(mockOnClose).not.toHaveBeenCalled();
    });

    it("shows an error in the modal when checkout fails", async () => {
      mockStartCheckout.mockImplementationOnce(
        async (
          _id: string,
          options?: { onCheckoutError?: (message: string) => void },
        ) => {
          options?.onCheckoutError?.("Something went wrong, please try again.");
          return false;
        },
      );
      const user = userEvent.setup();
      renderWithProviders(<ActivateSubscriptionModal {...defaultProps} />);
      await user.click(screen.getByText("Activate and pay"));
      await waitFor(() => {
        expect(screen.getByRole("alert")).toHaveTextContent(
          /Something went wrong, please try again/i,
        );
      });
    });
  });
});
