import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter, useNavigate, useLocation } from "react-router-dom";
import "@testing-library/jest-dom";
import Topbar from "../Topbar";
import { PAGE_PORTAL_DASHBOARD } from "@kivunova/kivufrontendcommon";

// Mock react-router hooks
jest.mock("react-router-dom", () => {
  const original = jest.requireActual("react-router-dom");
  return {
    ...original,
    useNavigate: jest.fn(),
    useLocation: jest.fn()
  };
});

jest.mock("@tanstack/react-query", () => ({
  useIsFetching: jest.fn(),
  useIsMutating: jest.fn()
}));

jest.mock("../../LanguageSelector/LanguageSelector", () => ({
  __esModule: true,
  default: () => <div data-testid="language-selector">Language Selector</div>
}));

// Mock @kivunova/kivufrontendcommon
// Note: jest.mock is hoisted, so we create context inside the factory function
jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    PAGE_PORTAL_DASHBOARD: "dashboard",
    PAGE_ROUTE_MEMBERSHIP_PLANS: "membership/plans",
    PAGE_ROUTE_MEMBERSHIP_SUBSCRIPTIONS: "membership/subscriptions",
    PORTAL_PREFIX: "portal",
    localizedPath: (path: string) => path,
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
    LOCALE: {
      EN: "en",
      FR: "fr",
      RW: "rw",
      SW: "sw",
      EN_RW: "en-RW",
      RW_RW: "rw-RW"
    },
    fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
    uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
  };
});

describe("Topbar Component", () => {
  const mockNavigate = jest.fn();
  const mockUseNavigate = useNavigate as jest.Mock;
  const mockUseLocation = useLocation as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseNavigate.mockReturnValue(mockNavigate);
  });

  test("renders correctly and matches snapshot", () => {
    mockUseLocation.mockReturnValue({ pathname: "/portal" });

    const { asFragment } = render(
      <MemoryRouter>
        <Topbar />
      </MemoryRouter>
    );

    expect(asFragment()).toMatchSnapshot();
  });

  test("shows 'Home' when path equals PAGE_PORTAL_DASHBOARD", () => {
    mockUseLocation.mockReturnValue({ pathname: `/${PAGE_PORTAL_DASHBOARD}` });

    render(
      <MemoryRouter>
        <Topbar />
      </MemoryRouter>
    );

    expect(screen.getByText("Home")).toBeInTheDocument();
  });

  test("shows last path segment as title for nested routes", () => {
    mockUseLocation.mockReturnValue({ pathname: "/portal/inventory/products" });

    render(
      <MemoryRouter>
        <Topbar />
      </MemoryRouter>
    );

    expect(screen.getByText("products")).toBeInTheDocument();
  });

  test("navigates back when back button is clicked", () => {
    mockUseLocation.mockReturnValue({ pathname: "/portal/inventory" });

    render(
      <MemoryRouter>
        <Topbar />
      </MemoryRouter>
    );

    const backButton = screen.getByRole("button");
    fireEvent.click(backButton);

    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });

  test("membership topbar shows Plans and Subscriptions and navigates", () => {
    mockUseLocation.mockReturnValue({
      pathname: "/en/membership/plans"
    });

    render(
      <MemoryRouter>
        <Topbar isMembership />
      </MemoryRouter>
    );

    expect(screen.getByRole("button", { name: /plans/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /subscriptions/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /subscriptions/i }));
    expect(mockNavigate).toHaveBeenCalledWith("membership/subscriptions");
  });
});
