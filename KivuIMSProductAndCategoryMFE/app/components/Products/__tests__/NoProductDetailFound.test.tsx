// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  KivuI18nContext: {
    Provider: ({ children }: { children: React.ReactNode }) => children
  },
  localizedPath: (path: string) => path
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import NoProductDetailFound from "../NoProductDetailFound";

// Mock navigation
const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate
}));

describe("NoProductDetailFound", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the no product detail found message", () => {
    render(
      <BrowserRouter>
        <NoProductDetailFound />
      </BrowserRouter>
    );

    expect(screen.getByText(/product not found/i)).toBeInTheDocument();
  });

  it("renders the description text", () => {
    render(
      <BrowserRouter>
        <NoProductDetailFound />
      </BrowserRouter>
    );

    expect(
      screen.getByText(/doesn't exist or has been removed/i)
    ).toBeInTheDocument();
  });

  it("renders back to product list button", () => {
    render(
      <BrowserRouter>
        <NoProductDetailFound />
      </BrowserRouter>
    );

    const backButton = screen.getByRole("button", {
      name: /back to product list/i
    });
    expect(backButton).toBeInTheDocument();
  });

  it("navigates to /products when back button is clicked", () => {
    render(
      <BrowserRouter>
        <NoProductDetailFound />
      </BrowserRouter>
    );

    const backButton = screen.getByRole("button", {
      name: /back to product list/i
    });
    fireEvent.click(backButton);

    expect(mockNavigate).toHaveBeenCalledWith("/products");
  });

  it("matches snapshot", () => {
    const { asFragment } = render(
      <BrowserRouter>
        <NoProductDetailFound />
      </BrowserRouter>
    );
    expect(asFragment()).toMatchSnapshot();
  });
});
