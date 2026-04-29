import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ForgotPasswordWrapper from "../ForgotPasswordWrapper";
import { FORGOT_PWD_STEP } from "../Enums/forgotPasswordSteps";

const mockedNavigate = jest.fn();
jest.mock("react-router-dom", () => {
  const original = jest.requireActual("react-router-dom");
  return {
    ...original,
    useNavigate: () => mockedNavigate
  };
});

// Mock @kivunova/kivufrontendcommon
// Note: jest.mock is hoisted, so we create context inside the factory function
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    useKivunovaTranslation: () => ({
      t: (key: string, defaultValue?: string) => defaultValue || key,
      i18n: { language: "en" }
    }),
    KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
    AlertBannerContext: React.createContext({
      alert: undefined,
      setAlert: jest.fn(),
      resetAlert: jest.fn()
    }),
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    localizedPath: (path: string, _lang?: string, _defaultLang?: string) =>
      path,
    PAGE_ROUTE_LOGIN: "login",
    LOCALE: {
      EN_RW: "en-RW",
      RW_RW: "rw-RW"
    },
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
  };
});

// Mock react-query irrelevant internals
/* eslint-disable react/prop-types */
jest.mock("@tanstack/react-query", () => ({
  __esModule: true,
  useIsFetching: jest.fn(() => 0),
  useIsMutating: jest.fn(() => 0),
  useMutation: jest.fn(() => ({
    mutateAsync: jest.fn(),
    isPending: false
  })),
  QueryClient: jest.fn(() => ({})),
  // eslint-disable-next-line react/prop-types
  QueryClientProvider: ({ children }) => <>{children}</>
}));
/* eslint-enable react/prop-types */

// Step 1 component mock
jest.mock("../ForgotPassword", () => ({
  __esModule: true,
  default: ({ setNextStep, setEmail }) => (
    <div data-testid="forgot-otp-form">
      <button
        data-testid="set-email-and-step"
        onClick={() => {
          setEmail("test@example.com");
          setNextStep(FORGOT_PWD_STEP.RESET); // matches real wrapper logic
        }}
      >
        Simulate ForgotOtpForm Success
      </button>
    </div>
  )
}));

// Step 2 component mock
jest.mock("../ResetPassword", () => ({
  __esModule: true,
  default: ({ handleSuccess }) => (
    <div data-testid="reset-password-form">
      <button data-testid="call-handle-success" onClick={handleSuccess}>
        Simulate ResetPasswordForm Success
      </button>
    </div>
  )
}));

const renderWrapper = () => {
  const queryClient = new QueryClient();
  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        <ForgotPasswordWrapper />
      </QueryClientProvider>
    </MemoryRouter>
  );
};

describe("ForgotPasswordWrapper", () => {
  beforeEach(() => jest.clearAllMocks());

  it("renders ForgotOtpForm initially", () => {
    renderWrapper();
    expect(screen.getByTestId("forgot-otp-form")).toBeInTheDocument();
  });

  it("transitions to ResetPasswordForm after ForgotOtpForm success", async () => {
    const user = userEvent.setup();
    renderWrapper();

    await user.click(screen.getByTestId("set-email-and-step"));

    expect(screen.getByTestId("reset-password-form")).toBeInTheDocument();
  });

  it("navigates to login after ResetPasswordForm success", async () => {
    const user = userEvent.setup();
    renderWrapper();

    // Step 1 → Step 2
    await user.click(screen.getByTestId("set-email-and-step"));

    // Step 2 → navigate
    await user.click(screen.getByTestId("call-handle-success"));

    expect(mockedNavigate).toHaveBeenCalledTimes(1);
    expect(mockedNavigate).toHaveBeenCalledWith(
      expect.stringContaining("login")
    );
  });
});
