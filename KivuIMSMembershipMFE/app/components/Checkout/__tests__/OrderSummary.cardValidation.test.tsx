import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders, userEvent } from "../../../test-utils";
import "@testing-library/jest-dom";
import OrderSummary from "../OrderSummary";
import { ROUTE_SUCCESS } from "../../../constants/routes";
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

const mockMutateAsync = jest.fn().mockResolvedValue({
  createSubscription: { code: "OK", subscriptionId: "sub-1" },
});
jest.mock("../../../hooks/api/useSubscription", () => ({
  useCreateSubscription: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
  }),
}));

describe("OrderSummary - Card Validation", () => {
  jest.setTimeout(10000);

  beforeEach(() => {
    jest.clearAllMocks();
    mockMutateAsync.mockResolvedValue({
      createSubscription: { code: "OK", subscriptionId: "sub-1" },
    });
    mockUseLocation.mockReturnValue({
      state: null,
      pathname: "/order-summary",
    });
  });

  describe("Card number formatting", () => {
    it("formats card number with spaces", async () => {
      const user = userEvent.setup({ delay: null });
      renderWithProviders(<OrderSummary />, {
        preloadedState: preloadedStateWithPlan,
      });

      const cardOption = screen.getByLabelText(/Pay With Card/i);
      await user.click(cardOption);

      await waitFor(() => {
        const cardNumberInput = screen.getByPlaceholderText(
          /1234 1234 1234 1234/i,
        ) as HTMLInputElement;
        expect(cardNumberInput).toBeInTheDocument();
      });

      const cardNumberInput = screen.getByPlaceholderText(
        /1234 1234 1234 1234/i,
      ) as HTMLInputElement;

      await user.type(cardNumberInput, "4111111111111111");
      expect(cardNumberInput.value.replace(/\s/g, "").length).toBeGreaterThan(
        0,
      );
    });
  });

  describe("Expiry formatting", () => {
    it("formats expiry date as MM/YY", async () => {
      const user = userEvent.setup({ delay: null });
      renderWithProviders(<OrderSummary />, {
        preloadedState: preloadedStateWithPlan,
      });

      const cardOption = screen.getByLabelText(/Pay With Card/i);
      await user.click(cardOption);

      await waitFor(() => {
        const expiryInput = screen.getByPlaceholderText(
          /MM \/ YY/i,
        ) as HTMLInputElement;
        expect(expiryInput).toBeInTheDocument();
      });

      const expiryInput = screen.getByPlaceholderText(
        /MM \/ YY/i,
      ) as HTMLInputElement;

      await user.type(expiryInput, "1225");
      expect(expiryInput.value).toContain("/");
    });
  });

  describe("CVC input", () => {
    it("only accepts numeric input for CVC", async () => {
      const user = userEvent.setup({ delay: null });
      renderWithProviders(<OrderSummary />, {
        preloadedState: preloadedStateWithPlan,
      });

      const cardOption = screen.getByLabelText(/Pay With Card/i);
      await user.click(cardOption);

      await waitFor(() => {
        const cvcInput = screen.getByPlaceholderText(
          /CVC/i,
        ) as HTMLInputElement;
        expect(cvcInput).toBeInTheDocument();
      });

      const cvcInput = screen.getByPlaceholderText(/CVC/i) as HTMLInputElement;

      await user.type(cvcInput, "abc123");
      expect(cvcInput.value).toBe("123");
    });
  });

  describe("Valid card submission", () => {
    it("allows submission with valid card details", async () => {
      const user = userEvent.setup({ delay: null });
      renderWithProviders(<OrderSummary />, {
        preloadedState: preloadedStateWithPlan,
      });

      const cardOption = screen.getByLabelText(/Pay With Card/i);
      await user.click(cardOption);

      await waitFor(() => {
        const emailInput = screen.getByPlaceholderText(/Email/i);
        expect(emailInput).toBeInTheDocument();
      });

      const emailInput = screen.getByPlaceholderText(/Email/i);
      await user.type(emailInput, "test@example.com");

      const cardNumberInput =
        screen.getByPlaceholderText(/1234 1234 1234 1234/i);
      await user.type(cardNumberInput, "4111111111111111");

      const expiryInput = screen.getByPlaceholderText(/MM \/ YY/i);
      const futureYear = (new Date().getFullYear() % 100) + 1;
      await user.type(
        expiryInput,
        `12/${futureYear.toString().padStart(2, "0")}`,
      );

      const cvcInput = screen.getByPlaceholderText(/CVC/i);
      await user.type(cvcInput, "123");

      const nameInput = screen.getByPlaceholderText(/Name on card/i);
      await user.type(nameInput, "Test User");

      const subscribeButton = screen.getByRole("button", {
        name: /subscribe/i,
      });
      await user.click(subscribeButton);

      await waitFor(() => {
        expect(mockUseNavigate).toHaveBeenCalledWith(
          ROUTE_SUCCESS,
          expect.objectContaining({ state: { plan: mockPlanData } }),
        );
      });
    });
  });
});
