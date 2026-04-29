// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { BrowserRouter } from "react-router-dom";
import NoProductItemDetailFound from "../NoProductItemDetailFound";

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

describe("NoProductItemDetailFound", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders correctly", () => {
    const { asFragment } = render(
      <BrowserRouter>
        <NoProductItemDetailFound />
      </BrowserRouter>
    );

    expect(screen.getByText("Product Item not found")).toBeInTheDocument();
    expect(
      screen.getByText(
        /The product item you're looking for doesn't exist or has been removed/i
      )
    ).toBeInTheDocument();
    expect(screen.getByText("Go Back")).toBeInTheDocument();

    expect(asFragment()).toMatchSnapshot();
  });

  it("calls navigate(-1) when Go Back button is clicked", () => {
    render(
      <BrowserRouter>
        <NoProductItemDetailFound />
      </BrowserRouter>
    );

    const goBackButton = screen.getByText("Go Back");
    fireEvent.click(goBackButton);

    expect(mockNavigate).toHaveBeenCalledWith(-1);
    expect(mockNavigate).toHaveBeenCalledTimes(1);
  });
});
