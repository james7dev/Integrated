import React from "react";

const mockKivuI18nContext = React.createContext<unknown>(undefined);

jest.mock("@kivunova/kivufrontendcommon", () => ({
  KivuI18nContext: mockKivuI18nContext,
  LOCALE: {
    EN_RW: "en-RW",
    RW_RW: "rw-RW"
  },
  SUPPORTED_LOCALE: ["en-RW", "rw-RW"],
  getCurrentLocale: (defaultLang?: string) => defaultLang ?? "en-RW"
}));

jest.mock("i18next", () => ({
  __esModule: true,
  default: {
    language: "en-RW",
    changeLanguage: jest.fn(() => Promise.resolve())
  }
}));

jest.mock("../FirstVisitDownloadDialog/FirstVisitDownloadDialog", () => ({
  __esModule: true,
  default: () => <div data-testid="first-visit-dialog">FirstVisit</div>
}));

import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import LanguageLayout from "../LanguageLayout";
import { KivuI18nContext, LOCALE } from "@kivunova/kivufrontendcommon";

describe("LanguageLayout", () => {
  const renderLayout = () => {
    const setLanguage = jest.fn();
    render(
      <KivuI18nContext.Provider
        value={{
          language: LOCALE.EN_RW,
          setLanguage,
          defaultLang: LOCALE.EN_RW
        }}
      >
        <MemoryRouter initialEntries={["/"]}>
          <Routes>
            <Route path="/:lang?" element={<LanguageLayout />}>
              <Route index element={<div data-testid="outlet-child" />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </KivuI18nContext.Provider>
    );
    return { setLanguage };
  };

  beforeEach(() => {
    delete process.env.REACT_APP_SHOW_FIRST_VISIT_DIALOG;
  });

  afterEach(() => {
    delete process.env.REACT_APP_SHOW_FIRST_VISIT_DIALOG;
  });

  it("renders FirstVisitDownloadDialog when REACT_APP_SHOW_FIRST_VISIT_DIALOG is true", () => {
    process.env.REACT_APP_SHOW_FIRST_VISIT_DIALOG = "true";
    renderLayout();
    expect(screen.getByTestId("first-visit-dialog")).toBeInTheDocument();
  });

  it("does not render FirstVisitDownloadDialog when the env flag is unset", () => {
    renderLayout();
    expect(screen.queryByTestId("first-visit-dialog")).not.toBeInTheDocument();
  });

  it("does not render FirstVisitDownloadDialog when the env flag is false", () => {
    process.env.REACT_APP_SHOW_FIRST_VISIT_DIALOG = "false";
    renderLayout();
    expect(screen.queryByTestId("first-visit-dialog")).not.toBeInTheDocument();
  });
});
