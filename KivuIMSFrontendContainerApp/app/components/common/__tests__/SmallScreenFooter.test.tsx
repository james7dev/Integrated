import React from "react";
import { render, screen } from "@testing-library/react";
import SmallScreenFooter from "../SmallScreenFooter";

describe("SmallScreenFooter", () => {
  it("renders correctly", () => {
    render(<SmallScreenFooter />);

    expect(screen.getByTestId("forgot-password-footer")).toHaveTextContent(
      "© kivunova 2025"
    );
  });
});
