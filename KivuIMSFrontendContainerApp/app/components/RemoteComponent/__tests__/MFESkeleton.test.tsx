import React from "react";
import { render, screen } from "@testing-library/react";
import MFESkeleton from "../MFESkeleton";
import "@testing-library/jest-dom";

describe("MFESkeleton Component", () => {
  it("renders root container with accessibility attributes", () => {
    render(<MFESkeleton />);
    const container = screen.getByTestId("mfe-skeleton");

    expect(container).toBeInTheDocument();
    expect(container).toHaveAttribute("aria-busy", "true");
    expect(container).toHaveAttribute("role", "progressbar");
    expect(container).toHaveAttribute("aria-label", "Loading content");
  });

  it("renders a loading spinner", () => {
    const { container } = render(<MFESkeleton />);

    const progressbar = container.querySelector(".MuiCircularProgress-root");
    expect(progressbar).toBeInTheDocument();
  });

  it("renders loading text", () => {
    render(<MFESkeleton />);
    expect(screen.getByText("Hang tight")).toBeInTheDocument();
    expect(
      screen.getByText(/We're loading your experience/)
    ).toBeInTheDocument();
  });

  it("matches snapshot", () => {
    const { asFragment } = render(<MFESkeleton />);
    expect(asFragment()).toMatchSnapshot();
  });
});
