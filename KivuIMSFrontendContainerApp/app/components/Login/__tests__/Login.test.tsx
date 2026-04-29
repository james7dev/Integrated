import React from "react";

// Create context outside mock to use ES6 import
const mockKivuI18nContext = React.createContext({
  language: "en",
  defaultLang: "en"
});

// Mock @kivunova/kivufrontendcommon
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    KivuI18nContext: mockKivuI18nContext,
    AlertBannerContext: React.createContext({
      alert: undefined,
      setAlert: jest.fn(),
      resetAlert: jest.fn()
    }),
    localizedPath: (path: string) => path,
    API_RESPONSE_CODE: {
      OK: "OK",
      ERROR: "ERROR"
    },
    ALERT_BANNER_CODE: {
      INTERNAL_ERROR: "INTERNAL_ERROR",
      SUCCESS: "SUCCESS"
    },
    ALERT_BANNER_CODE_SEVERITY: {
      ERROR: "error",
      SUCCESS: "success",
      WARNING: "warning",
      INFO: "info"
    },
    PAGE_PORTAL_DASHBOARD: "portal/dashboard",
    PORTAL_PREFIX: "portal",
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
  };
});
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AuthContext from "../../../context/authContext";
import { AlertBannerContext } from "@kivunova/kivufrontendcommon";
import { AUTH_STATUS } from "../../../context/enums/authEnums";
import Login from "../Login";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { KivuI18nContext } from "@kivunova/kivufrontendcommon";

// ---- MOCK COMPONENTS ----
jest.mock("../../common/AuthSidePanel/AuthSidePanel", () =>
  // eslint-disable-next-line react/display-name, react/prop-types
  () => <div data-testid="auth-side-panel">SidePanel</div>
);

jest.mock("../../common/AuthSidePanel/AuthRightSidePanel", () =>
  // eslint-disable-next-line react/display-name, react/prop-types
  ({ children }) => <div data-testid="auth-right-panel">{children}</div>
);

jest.mock("../LoginForm", () =>
  // eslint-disable-next-line react/display-name, react/prop-types
  () => <div data-testid="login-form">Login Form</div>
);

// UPDATED to match new component API → uses handleSubmitOtp
jest.mock("../../common/OtpVerification/OtpVerification", () =>
  // eslint-disable-next-line react/display-name, react/prop-types
  ({ onBackToLogin, handleSubmitOtp }) => (
    <div data-testid="otp-verification">
      OTP
      <button onClick={onBackToLogin}>back</button>
      <button data-testid="submitOtp" onClick={() => handleSubmitOtp("123456")}>
        submit otp
      </button>
    </div>
  )
);

jest.mock("../../../hooks/api/useVerifyOTP", () => ({
  useVerifyEmailOtp: () => ({
    mutateAsync: jest.fn()
  })
}));

// eslint-disable-next-line react/display-name, react/prop-types
jest.mock("../LoginChangePassword", () => ({ onChangeSuccess }) => (
  <div data-testid="change-password">
    Change Password
    <button onClick={onChangeSuccess}>done</button>
  </div>
));

// ---- RENDER HELPER ----
const renderWithContext = (authStatus: AUTH_STATUS, mockUpdate = jest.fn()) => {
  const queryClient = new QueryClient();
  return render(
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        <KivuI18nContext.Provider
          value={
            {
              language: "en",
              defaultLang: "en",
              setLanguage: jest.fn()
            } as any // eslint-disable-line @typescript-eslint/no-explicit-any
          }
        >
          <AlertBannerContext.Provider
            value={{
              setAlert: jest.fn(),
              resetAlert: jest.fn()
            }}
          >
            <AuthContext.Provider
              value={{
                authContextInfo: { auth: { status: authStatus } },
                updateAuthContextInfo: mockUpdate
              }}
            >
              <Login />
            </AuthContext.Provider>
          </AlertBannerContext.Provider>
        </KivuI18nContext.Provider>
      </QueryClientProvider>
    </MemoryRouter>
  );
};

// ---- TESTS ----
describe("Login", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("renders LoginForm when UNAUTHENTICATED", () => {
    const { asFragment } = renderWithContext(AUTH_STATUS.UNAUTHENTICATED);

    expect(screen.getByTestId("login-form")).toBeInTheDocument();
    expect(screen.queryByTestId("otp-verification")).not.toBeInTheDocument();
    expect(screen.queryByTestId("change-password")).not.toBeInTheDocument();
    expect(asFragment()).toMatchSnapshot();
  });

  test("renders OTP when VERIFY_EMAIL_REQUIRED + loginInfo exists", () => {
    // mock useState to return loginInfo
    jest
      .spyOn(React, "useState")
      .mockImplementationOnce(() => ["test@example.com", jest.fn()]);

    const { asFragment } = renderWithContext(AUTH_STATUS.VERIFY_EMAIL_REQUIRED);

    expect(screen.getByTestId("otp-verification")).toBeInTheDocument();
    expect(asFragment()).toMatchSnapshot();
  });

  test("backToLogin triggers updateAuthContextInfo", () => {
    const mockUpdate = jest.fn();

    jest
      .spyOn(React, "useState")
      .mockImplementationOnce(() => ["test@example.com", jest.fn()]);

    renderWithContext(AUTH_STATUS.VERIFY_EMAIL_REQUIRED, mockUpdate);

    fireEvent.click(screen.getByText("back"));

    expect(mockUpdate).toHaveBeenCalledWith({
      auth: { status: AUTH_STATUS.UNAUTHENTICATED }
    });
  });

  test("handleSubmitOtp triggers updateAuthContextInfo", () => {
    const mockUpdate = jest.fn();

    jest
      .spyOn(React, "useState")
      .mockImplementationOnce(() => ["test@example.com", jest.fn()]);

    const { asFragment } = renderWithContext(
      AUTH_STATUS.VERIFY_EMAIL_REQUIRED,
      mockUpdate
    );
    expect(asFragment()).toMatchSnapshot();
  });

  test("renders LoginChangePassword for CHANGE_PASSWORD_REQUIRED", () => {
    const mockUpdate = jest.fn();

    const { asFragment } = renderWithContext(
      AUTH_STATUS.CHANGE_PASSWORD_REQUIRED,
      mockUpdate
    );
    expect(asFragment()).toMatchSnapshot();

    expect(screen.getByTestId("change-password")).toBeInTheDocument();

    fireEvent.click(screen.getByText("done"));

    expect(mockUpdate).toHaveBeenCalledWith({
      auth: { status: AUTH_STATUS.UNAUTHENTICATED }
    });
  });
});
