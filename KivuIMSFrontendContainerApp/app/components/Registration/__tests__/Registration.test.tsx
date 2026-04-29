import React from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import registrationReducer from "../../../store/slices/registrationSlice";
import Registration from "../Registration";
import { defaultRegistrationValues } from "../constants/registrationConstants";
import type { RegistrationData } from "../types/registrationTypes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as yup from "yup";

// ─── Component mocks ────────────────────────────────────────────────────────

jest.mock("../../common/AuthSidePanel/AuthRightSidePanel", () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="mock-auth-right-panel">{children}</div>
  )
}));

jest.mock("../../common/AuthSidePanel/AuthSidePanel", () => ({
  __esModule: true,
  default: () => <div data-testid="mock-auth-side-panel" />
}));

jest.mock("../RenderRegistrationIcon", () => ({
  __esModule: true,
  default: ({ index }: { index: number }) => (
    <div data-testid={`step-icon-${index}`} />
  )
}));

jest.mock("../AdminInfoForm", () => ({
  __esModule: true,
  default: () => <div data-testid="mock-admin-info-form" />
}));

jest.mock("../CompanyInfoForm", () => ({
  __esModule: true,
  default: () => <div data-testid="mock-company-info-form" />
}));

jest.mock("../ReviewAndSubmit", () => ({
  __esModule: true,
  default: () => <div data-testid="mock-review-and-submit" />
}));

// ─── Store mock ──────────────────────────────────────────────────────────────

jest.mock("../../../store/store", () => ({
  store: {
    dispatch: jest.fn(),
    getState: jest.fn(() => ({}))
  }
}));

// ─── API hook mock ───────────────────────────────────────────────────────────

jest.mock("../../../hooks/api/useCreateAccount", () => ({
  __esModule: true,
  default: () => ({
    mutateAsync: jest.fn(),
    isPending: false
  })
}));

// ─── kivufrontendcommon mock ─────────────────────────────────────────────────

jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");

  return {
    __esModule: true,

    // i18n
    useKivunovaTranslation: () => ({
      t: (_: string, def?: string) => def || _
    }),
    KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
    KivuEnvConfigContext: React.createContext({ countryCode: "RW" }),
    AlertBannerContext: React.createContext({
      alert: undefined,
      setAlert: jest.fn(),
      resetAlert: jest.fn()
    }),

    // Routing helpers
    localizedPath: (path: string) => path,
    PAGE_ROUTE_LOGIN: "/login",

    // Branding / constants
    BRAND_COLOR: "#0070f3",
    API_RESPONSE_CODE: { OK: "OK" },

    // Logging
    sendSentryLog: jest.fn(),
    SENTRY_LOG_LEVEL: {
      INFO: "info",
      WARNING: "warning",
      ERROR: "error"
    },

    // Domain constants
    BusinessType: { RETAIL: "RETAIL" },
    COUNTRY_CODE: { RWANDA: "RW" },
    CountryFullName: { RW: "Rwanda" },
    PhoneCountryCodeMap: {
      RW: { name: "Rwanda", dialCode: "+250", countryCode: "RW" },
      US: { name: "United States", dialCode: "+1", countryCode: "US" }
    },
    SupportedCurrencyCountryMap: {
      RW: {
        code: "RWF",
        label: "Rwandan Franc",
        labelTranslationKey: "currency-rwandan-franc"
      }
    },

    // Location hook
    useRwandaLocation: () => ({
      getProvinces: () => ["Kigali City"],
      getDistrictByProvince: () => ["Nyarugenge"],
      getSectors: () => ["Gitega"],
      getCells: () => ["Cell A"],
      getVillages: () => ["Village 1"],
      loading: false
    })
  };
});

// ─── Registration utils mock ─────────────────────────────────────────────────

jest.mock("../utils/registrationUtils", () => ({
  transformRegistrationToRequest: jest.fn(
    (data: { admin: unknown; company: unknown }) => ({
      admin: data.admin,
      company: data.company
    })
  ),
  getRegistrationAdminSchema: jest.fn((t) =>
    yup.object({
      country: yup
        .string()
        .required(t("country-required-error-message", "Country is required")),
      province: yup
        .string()
        .required(t("province-required-error-message", "Province is required"))
    })
  ),
  getRegistrationCompanySchema: jest.fn((t) =>
    yup.object({
      country: yup
        .string()
        .required(t("country-required-error-message", "Country is required")),
      province: yup
        .string()
        .required(t("province-required-error-message", "Province is required"))
    })
  ),
  getRegistrationAddressSchema: jest.fn((t) =>
    yup.object({
      country: yup
        .string()
        .required(t("country-required-error-message", "Country is required")),
      province: yup
        .string()
        .required(t("province-required-error-message", "Province is required"))
    })
  )
}));

// ─── Helpers ──────────────────────────────────────────────────────────────────

const createTestStore = (
  mockData: RegistrationData = defaultRegistrationValues
) =>
  configureStore({
    reducer: { registration: registrationReducer },
    preloadedState: {
      registration: { registrationFormData: mockData }
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: false,
        immutableCheck: false
      })
  });

const queryClient = new QueryClient();

const renderWithStore = (mockData?: RegistrationData) => {
  const testStore = createTestStore(mockData);
  return {
    store: testStore,
    ...render(
      <QueryClientProvider client={queryClient}>
        <Provider store={testStore}>
          <MemoryRouter>
            <Registration />
          </MemoryRouter>
        </Provider>
      </QueryClientProvider>
    )
  };
};

describe("Registration (unit)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders initial step with Admin form", () => {
    const { asFragment } = renderWithStore();
    expect(asFragment()).toMatchSnapshot();
  });
});
