import React from "react";
import { jest } from "@jest/globals";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Welcome from "../Welcome";
import { PAGE_ROUTE_LOGIN } from "@kivunova/kivufrontendcommon";

jest.mock("../../Utils/embeddedShellSession", () => ({
  isEmbeddedShellActive: () => false
}));
import AuthContext from "../../context/authContext";
import { AUTH_STATUS } from "../../context/enums/authEnums";

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, def?: string) => def || key,
    i18n: { changeLanguage: jest.fn(), language: "en" }
  })
}));

jest.mock("@kivunova/kivufrontendcommon", () => ({
  PAGE_ROUTE_LOGIN: "login",
  useKivunovaTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en" }
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
  localizedPath: (p: string) => p,
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
}));

// Mock AuthContext - we'll provide it directly in the test

describe("Welcome Component", () => {
  test("renders logo, heading, description, and button", () => {
    const mockAuthContextValue = {
      authContextInfo: {
        auth: {
          status: AUTH_STATUS.UNAUTHENTICATED
        }
      },
      updateAuthContextInfo: jest.fn()
    };

    render(
      <MemoryRouter>
        <AuthContext.Provider value={mockAuthContextValue}>
          <Welcome />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    // Logo
    const logo = screen.getByAltText(/Kivu IMS Logo/i);
    expect(logo).toBeInTheDocument();

    // Heading (use i18n key text during tests)
    const heading = screen.getByText(/welcome-to-ims-heading-text/i);
    expect(heading).toBeInTheDocument();

    // Description
    const description = screen.getByText(/welcome-to-ims-intro-text/i);
    expect(description).toBeInTheDocument();

    // Button
    const button = screen.getByRole("button", { name: /get-started-button/i });
    expect(button).toBeInTheDocument();
  });

  test("navigates to login page on button click", async () => {
    const user = userEvent.setup();
    const mockAuthContextValue = {
      authContextInfo: {
        auth: {
          status: AUTH_STATUS.UNAUTHENTICATED
        }
      },
      updateAuthContextInfo: jest.fn()
    };

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AuthContext.Provider value={mockAuthContextValue}>
          <Routes>
            <Route path="/" element={<Welcome />} />
            <Route path={PAGE_ROUTE_LOGIN} element={<div>Login Page</div>} />
          </Routes>
        </AuthContext.Provider>
      </MemoryRouter>
    );

    const button = screen.getByRole("button", { name: /get-started-button/i });
    await user.click(button);

    // Check if login page is rendered
    const loginPageText = await screen.findByText(/Login Page/i);
    expect(loginPageText).toBeInTheDocument();
  });
});
