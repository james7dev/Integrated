// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import NoProductItemsFound from "../NoProductItemsFound";

describe("NoProductItemsFound", () => {
  it("renders correctly", () => {
    const onAddItem = jest.fn();
    const { asFragment } = render(
      <NoProductItemsFound onAddItem={onAddItem} />
    );

    expect(screen.getByText("No Product Items Found")).toBeInTheDocument();
    expect(
      screen.getByText(/It looks like there are no items for this product yet/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Click below to add your first item/i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /add item/i })
    ).toBeInTheDocument();

    expect(asFragment()).toMatchSnapshot();
  });

  it("calls onAddItem when Add Item button is clicked", () => {
    const onAddItem = jest.fn();
    render(<NoProductItemsFound onAddItem={onAddItem} />);

    fireEvent.click(screen.getByRole("button", { name: /add item/i }));

    expect(onAddItem).toHaveBeenCalledTimes(1);
  });

  it("has correct styling structure", () => {
    const onAddItem = jest.fn();
    const { container } = render(<NoProductItemsFound onAddItem={onAddItem} />);
    const box = container.firstChild;

    expect(box).toBeInTheDocument();
  });
});
