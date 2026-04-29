jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import NoReceiptFound from "../NoReceiptFound";

describe("NoReceiptFound", () => {
  it("renders no receipts found message", () => {
    render(<NoReceiptFound />);
    expect(screen.getByText("No receipts found")).toBeInTheDocument();
  });

  it("renders helpful description", () => {
    render(<NoReceiptFound />);
    expect(
      screen.getByText("Receipts are typically generated from Payments.")
    ).toBeInTheDocument();
  });
});
