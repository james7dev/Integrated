import React from "react";
import { render, fireEvent, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import LoginForm, { LoginFormProps } from "../LoginForm";

jest.mock("@kivunova/kivufrontendcommon", () => {
  return {
    __esModule: true,
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback?: string) => fallback || _key
    }),
    localizedPath: jest.fn(() => "/forgot-password"),
    KivuI18nContext: React.createContext({
      language: "en",
      defaultLang: "en"
    }),
    useToggleVisibility: () => ({
      isVisible: false,
      toggle: jest.fn()
    }),
    EMAIL_REGEX: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
  };
});

const mockMutateAsync = jest.fn();
jest.mock("../../../hooks/api/useLogin", () => ({
  __esModule: true,
  default: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false
  })
}));

jest.mock("../../../constants/kivunovaWebsite", () => ({
  __esModule: true,
  getPrivacyPolicyUrl: () => "#"
}));

const renderForm = (props?: Partial<LoginFormProps>) => {
  const queryClient = new QueryClient();

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <LoginForm setLoginInfo={props?.setLoginInfo ?? jest.fn()} />
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe("LoginForm (unit)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders form snapshot", () => {
    const { asFragment } = renderForm();
    expect(asFragment()).toMatchSnapshot();
  });

  it("validates required fields on empty submit", async () => {
    renderForm();

    fireEvent.click(screen.getByTestId("login-submit"));

    expect(await screen.findByText("Email is required")).toBeInTheDocument();
    expect(await screen.findByText("Password is required")).toBeInTheDocument();
  });

  it("validates email format", async () => {
    renderForm();

    fireEvent.change(screen.getByTestId("login-email"), {
      target: { value: "not-an-email" }
    });

    fireEvent.click(screen.getByTestId("login-submit"));

    expect(await screen.findByText("Enter a valid email")).toBeInTheDocument();
  });

  it("validates password min length", async () => {
    renderForm();

    fireEvent.change(screen.getByTestId("login-email"), {
      target: { value: "test@example.com" }
    });

    fireEvent.change(screen.getByTestId("login-password"), {
      target: { value: "12345" }
    });

    fireEvent.click(screen.getByTestId("login-submit"));

    expect(
      await screen.findByText("Password should be at least 8 characters")
    ).toBeInTheDocument();
  });

  it("calls setLoginInfo & login mutation on valid submit", async () => {
    const mockSetLoginInfo = jest.fn();
    mockMutateAsync.mockResolvedValueOnce({ success: true });

    renderForm({ setLoginInfo: mockSetLoginInfo });

    fireEvent.change(screen.getByTestId("login-email"), {
      target: { value: "user@test.com" }
    });

    fireEvent.change(screen.getByTestId("login-password"), {
      target: { value: "password123" }
    });

    fireEvent.click(screen.getByTestId("login-submit"));

    await waitFor(() => {
      expect(mockSetLoginInfo).toHaveBeenCalledWith("user@test.com");
      expect(mockMutateAsync).toHaveBeenCalledWith({
        email: "user@test.com",
        password: "password123"
      });
    });
  });
});
