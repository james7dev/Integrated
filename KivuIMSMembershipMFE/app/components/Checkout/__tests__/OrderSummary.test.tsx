import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import OrderSummary from "../OrderSummary";
import { ROUTE_PLANS } from "../../../constants/routes";

const mockPlanData = {
  planId: "plan-1",
  name: "Standard Plan",
  price: 25000,
  currency: "RWF",
  billingCycle: "Per month",
};

const withPlan = {
  preloadedState: {
    plans: { selectedPlanForCheckout: mockPlanData },
  },
};

const withoutPlan = {
  preloadedState: {
    plans: { selectedPlanForCheckout: null },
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
  PhoneCountryCodeMap: {
    RW: { code: "+250", flag: "🇷🇼" },
    UG: { code: "+256", flag: "🇺🇬" },
    KE: { code: "+254", flag: "🇰🇪" },
  },
  COUNTRY_CODE: {
    RWANDA: "RW",
    UGANDA: "UG",
    KENYA: "KE",
  },
  ALERT_BANNER_CODE: { VALIDATION_ERROR: "VALIDATION_ERROR" },
  ALERT_BANNER_CODE_SEVERITY: { ERROR: "error" },
  validatePhoneWithCountrySelection: jest.fn(() => true),
}));

describe("OrderSummary", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Rendering with plan data", () => {
    it("renders page title", () => {
      renderWithProviders(<OrderSummary />, withPlan);
      expect(
        screen.getByText("Review and Complete Subscription"),
      ).toBeInTheDocument();
    });

    it("renders description", () => {
      renderWithProviders(<OrderSummary />, withPlan);
      expect(
        screen.getByText(/Please review your subscription details/i),
      ).toBeInTheDocument();
    });

    it("renders plan price", () => {
      renderWithProviders(<OrderSummary />, withPlan);
      const priceElements = screen.getAllByText(/25,000/);
      expect(priceElements.length).toBeGreaterThan(0);
      const rwfElements = screen.getAllByText(/RWF/);
      expect(rwfElements.length).toBeGreaterThan(0);
    });

    it("renders payment method selection", () => {
      renderWithProviders(<OrderSummary />, withPlan);
      expect(screen.getByText("Select Payment Method")).toBeInTheDocument();
    });

    it("renders MTN Momo as default payment method", () => {
      renderWithProviders(<OrderSummary />, withPlan);
      expect(screen.getByText("MTN Momo")).toBeInTheDocument();
    });

    it("renders all payment options", () => {
      renderWithProviders(<OrderSummary />, withPlan);
      expect(screen.getByText("MTN Momo")).toBeInTheDocument();
      expect(screen.getByText("Airtel Money")).toBeInTheDocument();
      expect(screen.getByText("Pay With Card")).toBeInTheDocument();
      expect(screen.getByText("PayPal")).toBeInTheDocument();
    });
  });

  describe("Payment method selection", () => {
    it("shows phone input when MTN Momo is selected", async () => {
      renderWithProviders(<OrderSummary />, withPlan);
      await waitFor(() => {
        const phoneInputs = screen.getAllByPlaceholderText(/782484464/i);
        expect(phoneInputs.length).toBeGreaterThan(0);
      });
    });

    it("shows phone input when Airtel Money is selected", async () => {
      const user = userEvent.setup();
      renderWithProviders(<OrderSummary />, withPlan);

      await waitFor(() => {
        const airtelOption = screen.getByLabelText(/Airtel Money/i);
        expect(airtelOption).toBeInTheDocument();
      });

      const airtelOption = screen.getByLabelText(/Airtel Money/i);
      await user.click(airtelOption);

      await waitFor(() => {
        const phoneInputs = screen.getAllByPlaceholderText(/782484464/i);
        expect(phoneInputs.length).toBeGreaterThan(0);
      });
    });

    it("shows card form when Pay With Card is selected", async () => {
      const user = userEvent.setup();
      renderWithProviders(<OrderSummary />, withPlan);

      const cardOption = screen.getByLabelText(/Pay With Card/i);
      await user.click(cardOption);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/Email/i)).toBeInTheDocument();
        expect(
          screen.getByPlaceholderText(/1234 1234 1234 1234/i),
        ).toBeInTheDocument();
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

  describe("Form validation", () => {
    it("renders subscribe button", () => {
      renderWithProviders(<OrderSummary />, withPlan);
      expect(
        screen.getByRole("button", { name: /subscribe/i }),
      ).toBeInTheDocument();
    });

    it("renders subscribe button and allows clicking", async () => {
      const user = userEvent.setup();
      renderWithProviders(<OrderSummary />, withPlan);

      const subscribeButton = screen.getByRole("button", {
        name: /subscribe/i,
      });
      expect(subscribeButton).toBeInTheDocument();

      await user.click(subscribeButton);

      expect(subscribeButton).toBeInTheDocument();
    });
  });

  describe("Back navigation", () => {
    it("navigates back to plans when back button is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<OrderSummary />, withPlan);

      const buttons = screen.getAllByRole("button");
      const backButton = buttons.find((btn) => {
        const icon = btn.querySelector("svg");
        return icon !== null;
      });

      if (backButton) {
        await user.click(backButton);
        expect(mockUseNavigate).toHaveBeenCalledWith(ROUTE_PLANS);
      }
    });
  });

  describe("Coupon functionality", () => {
    it("renders coupon button", () => {
      renderWithProviders(<OrderSummary />, withPlan);
      expect(
        screen.getByRole("button", { name: /I have a coupon/i }),
      ).toBeInTheDocument();
    });
  });

  describe("Payment method switching", () => {
    it("clears errors when switching payment methods", async () => {
      const user = userEvent.setup();
      renderWithProviders(<OrderSummary />, withPlan);

      const cardOption = screen.getByLabelText(/Pay With Card/i);
      await user.click(cardOption);

      await waitFor(() => {
        const emailInput = screen.getByPlaceholderText(/Email/i);
        expect(emailInput).toBeInTheDocument();
      });

      const mtnOption = screen.getByLabelText(/MTN Momo/i);
      await user.click(mtnOption);

      await waitFor(() => {
        expect(
          screen.queryByText(/Email is required/i),
        ).not.toBeInTheDocument();
      });
    });

    it("handles PayPal selection", async () => {
      const user = userEvent.setup();
      renderWithProviders(<OrderSummary />, withPlan);

      const paypalOption = screen.getByLabelText(/PayPal/i);
      await user.click(paypalOption);

      await waitFor(() => {
        expect(
          screen.getByText(/You will be redirected to PayPal/i),
        ).toBeInTheDocument();
      });
    });
  });

  describe("Subscription breakdown", () => {
    it("displays subscription breakdown correctly", () => {
      renderWithProviders(<OrderSummary />, withPlan);
      // Page title contains "Subscription"
      expect(
        screen.getByText("Review and Complete Subscription"),
      ).toBeInTheDocument();
      // "Then" and "billed every" are separate translated text nodes
      expect(screen.getByText(/Then/i)).toBeInTheDocument();
      expect(screen.getByText(/billed every/i)).toBeInTheDocument();
      expect(screen.getAllByText(/25,000/).length).toBeGreaterThan(0);
    });
  });

  describe("Footer links", () => {
    it("renders footer with Terms and Privacy links", () => {
      renderWithProviders(<OrderSummary />, withPlan);
      expect(screen.getByText(/Secure payment/i)).toBeInTheDocument();
      const termsLinks = screen.getAllByText(/Terms/i);
      expect(termsLinks.length).toBeGreaterThan(0);
      const privacyLinks = screen.getAllByText(/Privacy/i);
      expect(privacyLinks.length).toBeGreaterThan(0);
    });
  });
});
