import React from "react";
import { render, screen } from "@testing-library/react";
import SmallScreenFooter from "../SmallScreenFooter";

describe("SmallScreenFooter", () => {
  it("renders correctly", () => {
    render(<SmallScreenFooter />);

    const footer = screen.getByTestId("forgot-password-footer");
    expect(footer.textContent).toContain("© kivunova");
  });
});
