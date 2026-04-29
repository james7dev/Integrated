import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import "@testing-library/jest-dom";
import PaymentOptions from "../PaymentOptions";

const theme = createTheme();

const mockPlanData = {
  planId: "plan-1",
  name: "Standard Plan",
  price: 25000,
  currency: "RWF",
  billingCycle: "Per month",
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
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback,
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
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
  validatePhoneWithCountrySelection: jest.fn(() => true),
}));

// Minimal Redux store factory — mirrors the shape the component reads from:
// state.plans.selectedPlanForCheckout
const makeStore = (
  selectedPlanForCheckout: typeof mockPlanData | null = null,
) =>
  configureStore({
    reducer: {
      plans: (state = { selectedPlanForCheckout }) => state,
    },
  });

const renderWithProviders = (ui: React.ReactElement, store = makeStore()) => {
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <ThemeProvider theme={theme}>{ui}</ThemeProvider>
      </MemoryRouter>
    </Provider>,
  );
};

describe("PaymentOptions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Rendering", () => {
    it("renders payment method selection", async () => {
      renderWithProviders(<PaymentOptions />, makeStore(mockPlanData));
      await waitFor(() => {
        expect(screen.getByText("Select Payment Method")).toBeInTheDocument();
      });
    });

    it("renders all payment options", async () => {
      renderWithProviders(<PaymentOptions />, makeStore(mockPlanData));
      await waitFor(() => {
        expect(screen.getByText("MTN Momo")).toBeInTheDocument();
        expect(screen.getByText("Airtel Money")).toBeInTheDocument();
        expect(screen.getByText("Pay With Card")).toBeInTheDocument();
        expect(screen.getByText("PayPal")).toBeInTheDocument();
      });
    });

    it("renders MTN Momo as default selected", async () => {
      renderWithProviders(<PaymentOptions />, makeStore(mockPlanData));
      await waitFor(() => {
        const mtnOption = screen.getByLabelText(/MTN Momo/i);
        expect(mtnOption).toBeChecked();
      });
    });
  });

  describe("Payment method selection", () => {
    it("shows phone input when MTN Momo is selected", async () => {
      renderWithProviders(<PaymentOptions />, makeStore(mockPlanData));
      await waitFor(() => {
        const phoneInputs = screen.getAllByPlaceholderText(/782484464/i);
        expect(phoneInputs.length).toBeGreaterThan(0);
      });
    });

    it("shows phone input when Airtel Money is selected", async () => {
      const user = userEvent.setup();
      renderWithProviders(<PaymentOptions />, makeStore(mockPlanData));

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
      renderWithProviders(<PaymentOptions />, makeStore(mockPlanData));

      await waitFor(() => {
        const cardOption = screen.getByLabelText(/Pay With Card/i);
        expect(cardOption).toBeInTheDocument();
      });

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
      renderWithProviders(<PaymentOptions />, makeStore(null));
      expect(screen.getByText("No plan selected")).toBeInTheDocument();
    });
  });
});
