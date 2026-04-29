import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import NoStoreDetailFound from "../NoStoreDetailFound";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate
}));

jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#6f49c9",
  PAGE_PORTAL_DASHBOARD: "/dashboard",
  PORTAL_PREFIX: "/portal",
  localizedPath: (path: string, language: string, defaultLang: string) =>
    language && language !== defaultLang ? `/${language}${path}` : path,
  KivuI18nContext: React.createContext({
    language: "en",
    defaultLang: "en"
  }),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

describe("NoStoreDetailFound", () => {
  const theme = createTheme();

  const renderComponent = () => {
    return render(
      <ThemeProvider theme={theme}>
        <NoStoreDetailFound />
      </ThemeProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Rendering", () => {
    it("renders the heading text", () => {
      renderComponent();
      expect(screen.getByText("Store not found")).toBeInTheDocument();
    });

    it("renders the description text", () => {
      renderComponent();
      expect(
        screen.getByText(
          "The store you're looking for doesn't exist or has been removed."
        )
      ).toBeInTheDocument();
    });

    it("renders the Back home button", () => {
      renderComponent();
      expect(
        screen.getByRole("button", { name: /Back home/i })
      ).toBeInTheDocument();
    });

    it("renders the back arrow icon", () => {
      renderComponent();
      expect(screen.getByTestId("ArrowBackOutlinedIcon")).toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("navigates to dashboard when Back home is clicked with default language", () => {
      renderComponent();

      fireEvent.click(screen.getByRole("button", { name: /Back home/i }));

      expect(mockNavigate).toHaveBeenCalledWith("/portal/dashboard");
    });

    it("navigates with language prefix when language differs from default", () => {
      const { KivuI18nContext } = jest.requireMock(
        "@kivunova/kivufrontendcommon"
      );

      render(
        <ThemeProvider theme={theme}>
          <KivuI18nContext.Provider
            value={{ language: "fr", defaultLang: "en" }}
          >
            <NoStoreDetailFound />
          </KivuI18nContext.Provider>
        </ThemeProvider>
      );

      fireEvent.click(screen.getByRole("button", { name: /Back home/i }));

      expect(mockNavigate).toHaveBeenCalledWith("/fr/portal/dashboard");
    });

    it("calls navigate exactly once when Back home is clicked", () => {
      renderComponent();

      fireEvent.click(screen.getByRole("button", { name: /Back home/i }));

      expect(mockNavigate).toHaveBeenCalledTimes(1);
    });
  });

  describe("Translations", () => {
    it("renders translated heading", () => {
      renderComponent();
      expect(screen.getByText("Store not found")).toBeInTheDocument();
    });

    it("renders translated description", () => {
      renderComponent();
      expect(
        screen.getByText(
          "The store you're looking for doesn't exist or has been removed."
        )
      ).toBeInTheDocument();
    });

    it("renders translated Back home button", () => {
      renderComponent();
      expect(
        screen.getByRole("button", { name: /Back home/i })
      ).toBeInTheDocument();
    });
  });
});
