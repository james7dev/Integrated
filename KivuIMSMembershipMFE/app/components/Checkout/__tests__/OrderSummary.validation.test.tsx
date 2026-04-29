import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import OrderSummary from "../OrderSummary";
import {
  initialPlanState,
  type SelectedPlanForCheckout,
} from "../../../store/slices/planSlice";

const mockPlanData: SelectedPlanForCheckout = {
  planId: "plan-1",
  name: "Standard Plan",
  description: "Standard plan description",
  isActive: true,
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  price: 25000,
  currency: "RWF",
  billingCycle: "Per month",
  billingCycleId: "bc-1",
};

const preloadedStateWithPlan = {
  plans: {
    ...initialPlanState,
    selectedPlanForCheckout: mockPlanData,
  },
};

const mockUseLocation = jest.fn(() => ({
  state: null,
  pathname: "/order-summary",
}));

const mockUseNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useLocation: () => mockUseLocation(),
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

describe("OrderSummary - Validation", () => {
  jest.setTimeout(10000);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Card validation", () => {
    it("shows error when card email is invalid", async () => {
      const user = userEvent.setup({ delay: null });
      renderWithProviders(<OrderSummary />, {
        preloadedState: preloadedStateWithPlan,
      });

      await waitFor(() => {
        expect(screen.getByLabelText(/Pay With Card/i)).toBeInTheDocument();
      });

      const cardOption = screen.getByLabelText(/Pay With Card/i);
      await user.click(cardOption);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/Email/i)).toBeInTheDocument();
      });

      const emailInput = screen.getByPlaceholderText(/Email/i);
      await user.type(emailInput, "invalid-email");
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText(/Invalid email format/i)).toBeInTheDocument();
      });
    });

    it("shows error when card number is invalid", async () => {
      const user = userEvent.setup({ delay: null });
      renderWithProviders(<OrderSummary />, {
        preloadedState: preloadedStateWithPlan,
      });

      const cardOption = screen.getByLabelText(/Pay With Card/i);
      await user.click(cardOption);

      await waitFor(() => {
        expect(
          screen.getByPlaceholderText(/1234 1234 1234 1234/i),
        ).toBeInTheDocument();
      });

      const cardNumberInput =
        screen.getByPlaceholderText(/1234 1234 1234 1234/i);
      await user.type(cardNumberInput, "123");
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText(/Invalid card number/i)).toBeInTheDocument();
      });
    });

    it("shows error when card expiry is invalid", async () => {
      const user = userEvent.setup({ delay: null });
      renderWithProviders(<OrderSummary />, {
        preloadedState: preloadedStateWithPlan,
      });

      const cardOption = screen.getByLabelText(/Pay With Card/i);
      await user.click(cardOption);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/MM \/ YY/i)).toBeInTheDocument();
      });

      const expiryInput = screen.getByPlaceholderText(/MM \/ YY/i);
      await user.type(expiryInput, "01/20");
      await user.tab();

      await waitFor(() => {
        expect(
          screen.getByText(/Invalid or expired date/i),
        ).toBeInTheDocument();
      });
    });

    it("shows error when CVC is invalid", async () => {
      const user = userEvent.setup({ delay: null });
      renderWithProviders(<OrderSummary />, {
        preloadedState: preloadedStateWithPlan,
      });

      const cardOption = screen.getByLabelText(/Pay With Card/i);
      await user.click(cardOption);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/CVC/i)).toBeInTheDocument();
      });

      const cvcInput = screen.getByPlaceholderText(/CVC/i);
      await user.type(cvcInput, "12");
      await user.tab();

      await waitFor(() => {
        expect(screen.getByText(/Invalid CVC/i)).toBeInTheDocument();
      });
    });

    it("shows error when card name is too short", async () => {
      const user = userEvent.setup({ delay: null });
      renderWithProviders(<OrderSummary />, {
        preloadedState: preloadedStateWithPlan,
      });

      const cardOption = screen.getByLabelText(/Pay With Card/i);
      await user.click(cardOption);

      await waitFor(() => {
        expect(
          screen.getByPlaceholderText(/Name on card/i),
        ).toBeInTheDocument();
      });

      const nameInput = screen.getByPlaceholderText(/Name on card/i);
      await user.type(nameInput, "A");
      await user.tab();

      await waitFor(() => {
        expect(
          screen.getByText(/Name must be at least 2 characters/i),
        ).toBeInTheDocument();
      });
    });
  });

  describe("Phone validation", () => {
    it("shows error when phone number is empty for MTN Momo", async () => {
      const user = userEvent.setup({ delay: null });
      renderWithProviders(<OrderSummary />, {
        preloadedState: preloadedStateWithPlan,
      });

      await waitFor(() => {
        expect(
          screen.getByRole("button", { name: /subscribe/i }),
        ).toBeInTheDocument();
      });

      const subscribeButton = screen.getByRole("button", {
        name: /subscribe/i,
      });
      await user.click(subscribeButton);

      await waitFor(() => {
        expect(
          screen.getByText(/Phone number is required/i),
        ).toBeInTheDocument();
      });
    });
  });
});
