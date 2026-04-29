// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  KivuI18nContext: jest.requireActual("react").createContext({
    language: "en",
    defaultLang: "en"
  }),
  localizedPath: (p: string) => p,
  PORTAL_PREFIX: "portal",
  PAGE_PORTAL_COMPANY: "company",
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import NoEmployeeDetailFound from "../NoEmployeeDetailFound";

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

describe("NoEmployeeDetailFound", () => {
  it("renders correctly", () => {
    render(
      <MemoryRouter>
        <NoEmployeeDetailFound />
      </MemoryRouter>
    );

    expect(screen.getByText("Employee Not Found")).toBeInTheDocument();
    expect(
      screen.getByText(
        "The employee you're looking for doesn't exist or has been removed."
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Back to Employee List/i })
    ).toBeInTheDocument();
  });

  it("navigates to the company portal on button click", () => {
    render(
      <MemoryRouter>
        <NoEmployeeDetailFound />
      </MemoryRouter>
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Back to Employee List/i })
    );

    expect(mockNavigate).toHaveBeenCalledWith("/portal/company");
  });
});
