import React from "react";
import { screen, waitFor, render, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AlertBannerProvider } from "@kivunova/kivufrontendcommon";
import { MemoryRouter } from "react-router-dom";

jest.mock("../../../hooks/api/useResetPassword", () => ({
  __esModule: true,
  default: jest.fn()
}));

import useResetPassword from "../../../hooks/api/useResetPassword";
import ResetPasswordForm from "../ResetPassword";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  __esModule: true,
  useKivunovaTranslation: () => ({ t: (k: string, d: string) => d }),
  BRAND_COLOR: "#6f49c9",
  BRAND_HOVER: "#5b36b0",
  KivuI18nContext: React.createContext({
    language: "en",
    defaultLang: "en"
  }),
  localizedPath: (p: string) => p,
  AlertBannerProvider: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  )
}));

const useResetPasswordMock = useResetPassword as jest.MockedFunction<
  typeof useResetPassword
>;

describe("ResetPasswordForm component", () => {
  beforeEach(() => jest.clearAllMocks());

  function renderWithProviders(props: { handleSuccess: jest.Mock }) {
    const queryClient = new QueryClient();

    return render(<ResetPasswordForm handleSuccess={props.handleSuccess} />, {
      wrapper: ({ children }) => (
        <QueryClientProvider client={queryClient}>
          <AlertBannerProvider>
            <MemoryRouter>{children}</MemoryRouter>
          </AlertBannerProvider>
        </QueryClientProvider>
      )
    });
  }

  it("renders form fields and submit button", () => {
    const mockReturn = {
      mutateAsync: jest.fn(),
      isPending: false
    } as unknown as ReturnType<typeof useResetPassword>;
    useResetPasswordMock.mockReturnValue(mockReturn);

    const handleSuccess = jest.fn();

    const { container } = renderWithProviders({ handleSuccess });

    expect(screen.getByTestId("reset-password-otp")).toBeInTheDocument();
    expect(
      screen.getByTestId("reset-password-new-password")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("reset-password-confirm-password")
    ).toBeInTheDocument();
    expect(screen.getByTestId("reset-password-submit")).toBeInTheDocument();

    expect(container).toMatchSnapshot();
  });

  it("calls mutateAsync with otp and newPassword on submit", async () => {
    const mutateAsync = jest.fn().mockResolvedValue({
      resetPassword: { code: "OK" }
    });

    const mockReturn = {
      mutateAsync,
      isPending: false
    } as unknown as ReturnType<typeof useResetPassword>;
    useResetPasswordMock.mockReturnValue(mockReturn);

    const handleSuccess = jest.fn();

    renderWithProviders({ handleSuccess });

    const otpInput = screen.getByTestId("reset-password-otp");
    const newPasswordInput = screen.getByTestId("reset-password-new-password");
    const confirmInput = screen.getByTestId("reset-password-confirm-password");

    fireEvent.change(otpInput, { target: { value: "123456" } });
    fireEvent.change(newPasswordInput, { target: { value: "password123" } });
    fireEvent.change(confirmInput, { target: { value: "password123" } });

    // Wait for validation to complete before submitting
    await waitFor(() => {
      const submitButton = screen.getByTestId("reset-password-submit");
      expect(submitButton).not.toBeDisabled();
    });

    const form = screen.getByTestId("reset-password-form");
    fireEvent.submit(form);

    // Wait for mutateAsync to be called with correct parameters
    await waitFor(() => {
      expect(mutateAsync).toHaveBeenCalledWith({
        otp: "123456",
        newPassword: "password123"
      });
    });

    // Verify handleSuccess was called
    await waitFor(() => {
      expect(handleSuccess).toHaveBeenCalledTimes(1);
    });
  });

  it("shows loading state when mutation is pending", () => {
    const mockReturn = {
      mutateAsync: jest.fn(),
      isPending: true
    } as unknown as ReturnType<typeof useResetPassword>;
    useResetPasswordMock.mockReturnValue(mockReturn);

    const handleSuccess = jest.fn();

    renderWithProviders({ handleSuccess });

    const submit = screen.getByTestId("reset-password-submit");
    expect(submit).toBeDisabled();
  });
});
