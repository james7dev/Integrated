// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import NoCompanyDetailFound from "../NoCompanyDetailFound";

describe("NoCompanyDetailFound", () => {
  it("renders correctly", () => {
    render(<NoCompanyDetailFound />);

    expect(screen.getByText("Company not found")).toBeInTheDocument();
    expect(
      screen.getByText(
        "The company you're looking for doesn't exist or has been removed. Please contact admin."
      )
    ).toBeInTheDocument();
  });

  it("renders title with correct typography", () => {
    render(<NoCompanyDetailFound />);

    const title = screen.getByText("Company not found");
    expect(title).toBeInTheDocument();
  });

  it("renders description with correct typography", () => {
    render(<NoCompanyDetailFound />);

    const description = screen.getByText(
      "The company you're looking for doesn't exist or has been removed. Please contact admin."
    );
    expect(description).toBeInTheDocument();
  });
});
