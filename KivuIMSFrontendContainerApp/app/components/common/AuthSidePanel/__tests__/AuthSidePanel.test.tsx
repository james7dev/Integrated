import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AuthSidePanel from "../AuthSidePanel";

jest.mock("../../../../Utils/embeddedShellSession", () => ({
  isEmbeddedShellActive: () => false
}));

jest.mock("@kivunova/kivufrontendcommon", () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require("react");
  return {
    useKivunovaTranslation: () => ({
      t: (_key: string, fallback: string) => fallback
    }),
    KivuI18nContext: React.createContext({
      language: "en",
      defaultLang: "en"
    }),
    localizedPath: (path: string) => path
  };
});

import { KivuI18nContext } from "@kivunova/kivufrontendcommon";

const mockI18nProviderValue = { language: "en", defaultLang: "en" };

function renderWithRouter(ui: React.ReactElement) {
  return render(
    <MemoryRouter>
      <KivuI18nContext.Provider value={mockI18nProviderValue}>
        {ui}
      </KivuI18nContext.Provider>
    </MemoryRouter>
  );
}

describe("AuthSidePanel", () => {
  it("renders the main container", () => {
    renderWithRouter(<AuthSidePanel />);
    const container = screen.getByTestId("auth-left-panel");
    expect(container).toBeInTheDocument();
  });

  it("renders the logo correctly", () => {
    renderWithRouter(<AuthSidePanel />);
    const logo = screen.getByTestId("auth-logo");
    expect(logo).toBeInTheDocument();
    expect(logo).toHaveAttribute("alt", "Kivu IMS Logo");
  });

  it("renders the intro text", () => {
    renderWithRouter(<AuthSidePanel />);
    const introText = screen.getByTestId("auth-left-text");
    expect(introText).toBeInTheDocument();
    expect(introText.textContent).toContain(
      "Re-imagining inventory management experience with advance data analytics for optimum performance"
    );
  });

  it("renders the download apps link", () => {
    renderWithRouter(<AuthSidePanel />);
    const link = screen.getByTestId("auth-download-apps-link");
    expect(link).toBeInTheDocument();
    expect(link.textContent).toContain("Download apps for Windows");
  });

  it("renders the footer text", () => {
    renderWithRouter(<AuthSidePanel />);
    const footer = screen.getByTestId("auth-left-footer");
    expect(footer).toBeInTheDocument();
    expect(footer.textContent).toBe("© kivunova 2025");
  });

  it("matches snapshot", () => {
    const { asFragment } = renderWithRouter(<AuthSidePanel />);
    expect(asFragment()).toMatchSnapshot();
  });
});
