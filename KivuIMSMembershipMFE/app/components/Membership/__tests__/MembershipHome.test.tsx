import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import "@testing-library/jest-dom";
import { ROUTE_PLANS } from "../../../constants/routes";
import MembershipHome from "../MembershipHome";

const theme = createTheme();

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback,
  }),
  KivuI18nContext: React.createContext({ language: "en", defaultLang: "en" }),
  localizedPath: (path: string) => path,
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

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <ThemeProvider theme={theme}>{ui}</ThemeProvider>
    </BrowserRouter>,
  );
};

describe("MembershipHome", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  describe("Rendering", () => {
    it("renders the main heading", () => {
      renderWithProviders(<MembershipHome />);
      expect(
        screen.getByText((content, element) => {
          return (
            element?.textContent === "Select the best planfor your needs" ||
            content.includes("Select the best plan")
          );
        }),
      ).toBeInTheDocument();
    });

    it("renders the description text", () => {
      renderWithProviders(<MembershipHome />);
      expect(
        screen.getByText(/To access all features of the system/i),
      ).toBeInTheDocument();
    });

    it("renders the Get Started button", () => {
      renderWithProviders(<MembershipHome />);
      const button = screen.getByRole("button", { name: /get started/i });
      expect(button).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("Get Started button navigates to plans page when clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<MembershipHome />);
      const button = screen.getByRole("button", { name: /get started/i });

      await user.click(button);

      expect(mockNavigate).toHaveBeenCalledWith(ROUTE_PLANS);
      expect(mockNavigate).toHaveBeenCalledTimes(1);
    });
  });
});
