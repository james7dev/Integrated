import React from "react";
import { screen, waitFor, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  QueryClient,
  QueryClientProvider,
  UseMutationResult
} from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import {
  AlertBannerProvider,
  API_RESPONSE_CODE
} from "@kivunova/kivufrontendcommon";

import { FORGOT_PWD_STEP } from "../Enums/forgotPasswordSteps";
import {
  ForgotPasswordRequest,
  ForgotPasswordResponse
} from "../../../Graphql/types/forgotPassword";

jest.mock("../../../hooks/api/useForgotPassword", () => ({
  __esModule: true,
  default: jest.fn()
}));

import useForgotPassword from "../../../hooks/api/useForgotPassword";

jest.mock("@kivunova/kivufrontendcommon", () => {
  return {
    __esModule: true,
    useKivunovaTranslation: () => ({ t: (_k: string, d: string) => d }),
    KivuI18nContext: React.createContext({
      language: "en",
      defaultLang: "en"
    }),
    AlertBannerContext: React.createContext({
      alert: undefined,
      setAlert: jest.fn(),
      resetAlert: jest.fn()
    }),
    localizedPath: (p: string) => p,
    PAGE_ROUTE_LOGIN: "/login",
    API_RESPONSE_CODE: {
      OK: "OK"
    },
    AlertBannerProvider: ({ children }: { children: React.ReactNode }) =>
      React.createElement("div", null, children)
  };
});

import ForgotOtpForm from "../ForgotPassword";

const useForgotPasswordMock = useForgotPassword as jest.MockedFunction<
  typeof useForgotPassword
>;

type MutationResult = UseMutationResult<
  ForgotPasswordResponse,
  Error,
  ForgotPasswordRequest
>;

const buildMutationResult = (
  overrides: Partial<MutationResult>
): MutationResult =>
  ({
    isPending: false,
    isLoading: false,
    isSuccess: false,
    isError: false,
    isIdle: true,
    data: undefined,
    error: null,
    mutate: jest.fn(),
    mutateAsync: jest.fn(),
    reset: jest.fn(),
    status: "idle",
    failureCount: 0,
    failureReason: null,
    variables: undefined,
    context: undefined,
    submittedAt: 0,
    ...overrides
  }) as unknown as MutationResult;

const renderComponent = (setNextStep: jest.Mock, setEmail: jest.Mock) => {
  const queryClient = new QueryClient();

  return render(
    <ForgotOtpForm setNextStep={setNextStep} setEmail={setEmail} />,
    {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>
          <AlertBannerProvider>
            <MemoryRouter>{children}</MemoryRouter>
          </AlertBannerProvider>
        </QueryClientProvider>
      )
    }
  );
};

describe("ForgotOtpForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders input and submit button", () => {
    useForgotPasswordMock.mockReturnValue(
      buildMutationResult({ mutateAsync: jest.fn() })
    );

    renderComponent(jest.fn(), jest.fn());

    expect(screen.getByTestId("forgot-password-email")).toBeInTheDocument();

    expect(screen.getByTestId("forgot-password-submit")).toBeInTheDocument();
  });

  it("submits email and moves to next step on success", async () => {
    const mutateAsync = jest.fn().mockImplementation((_vars, options) => {
      options?.onSuccess?.({
        forgotPassword: { code: API_RESPONSE_CODE.OK }
      });

      return Promise.resolve({
        forgotPassword: { code: API_RESPONSE_CODE.OK }
      });
    });

    useForgotPasswordMock.mockReturnValue(buildMutationResult({ mutateAsync }));

    const setNextStep = jest.fn();
    const setEmail = jest.fn();

    renderComponent(setNextStep, setEmail);

    const user = userEvent.setup();

    await user.type(
      screen.getByTestId("forgot-password-email"),
      "test@example.com"
    );

    await user.click(screen.getByTestId("forgot-password-submit"));

    await waitFor(() =>
      expect(mutateAsync).toHaveBeenCalledWith(
        { email: "test@example.com" },
        expect.objectContaining({
          onSuccess: expect.any(Function)
        })
      )
    );

    await waitFor(() =>
      expect(setNextStep).toHaveBeenCalledWith(FORGOT_PWD_STEP.RESET)
    );

    expect(setEmail).toHaveBeenCalledWith("test@example.com");
  });

  it("does not proceed if API response is not OK", async () => {
    const mutateAsync = jest.fn().mockImplementation((_vars, options) => {
      options?.onSuccess?.({
        forgotPassword: { code: "ERROR" }
      });

      return Promise.resolve({
        forgotPassword: { code: "ERROR" }
      });
    });

    useForgotPasswordMock.mockReturnValue(buildMutationResult({ mutateAsync }));

    const setNextStep = jest.fn();
    const setEmail = jest.fn();

    renderComponent(setNextStep, setEmail);

    const user = userEvent.setup();

    await user.type(
      screen.getByTestId("forgot-password-email"),
      "test@example.com"
    );

    await user.click(screen.getByTestId("forgot-password-submit"));

    await waitFor(() => expect(mutateAsync).toHaveBeenCalled());

    expect(setNextStep).not.toHaveBeenCalled();
    expect(setEmail).not.toHaveBeenCalled();
  });

  it("disables submit button when loading", () => {
    useForgotPasswordMock.mockReturnValue(
      buildMutationResult({
        isPending: true,
        isLoading: true
      })
    );

    renderComponent(jest.fn(), jest.fn());

    expect(screen.getByTestId("forgot-password-submit")).toBeDisabled();
  });
});
