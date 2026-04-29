import React from "react";
import { render, screen } from "@testing-library/react";
import CommonLoader from "../CommonLoader";

describe("CommonLoader Component", () => {
  test("renders CircularProgress", () => {
    render(<CommonLoader />);
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  test("renders default loading message when none is provided", () => {
    render(<CommonLoader />);
    expect(screen.getByText("Fetching...")).toBeInTheDocument();
  });

  test("renders custom loading message", () => {
    render(<CommonLoader loadingMessage="Loading employees..." />);
    expect(screen.getByText("Loading employees...")).toBeInTheDocument();
  });

  test("matches snapshot", () => {
    const { asFragment } = render(<CommonLoader />);
    expect(asFragment()).toMatchSnapshot();
  });
});
