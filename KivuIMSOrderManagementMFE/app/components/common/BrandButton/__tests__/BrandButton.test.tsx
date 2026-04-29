import React from "react";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import BrandButton from "../BrandButton";

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<BrowserRouter>{ui}</BrowserRouter>);
};

describe("BrandButton", () => {
  it("renders with primary variant by default", () => {
    renderWithRouter(<BrandButton>Click me</BrandButton>);
    expect(screen.getByRole("button")).toBeInTheDocument();
    expect(screen.getByText("Click me")).toBeInTheDocument();
  });

  it("renders with primary variant explicitly", () => {
    renderWithRouter(
      <BrandButton variant="primary">Primary Button</BrandButton>
    );
    expect(screen.getByText("Primary Button")).toBeInTheDocument();
  });

  it("renders with outlined variant", () => {
    renderWithRouter(
      <BrandButton variant="outlined">Outlined Button</BrandButton>
    );
    expect(screen.getByText("Outlined Button")).toBeInTheDocument();
  });

  it("renders with error variant", () => {
    renderWithRouter(<BrandButton variant="error">Error Button</BrandButton>);
    expect(screen.getByText("Error Button")).toBeInTheDocument();
  });

  it("renders disabled button", () => {
    renderWithRouter(<BrandButton disabled>Disabled Button</BrandButton>);
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("aria-disabled", "true");
  });

  it("handles onClick event", () => {
    const handleClick = jest.fn();
    renderWithRouter(<BrandButton onClick={handleClick}>Click me</BrandButton>);
    screen.getByRole("button").click();
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("renders with custom sx styles", () => {
    renderWithRouter(
      <BrandButton sx={{ marginTop: 2 }}>Custom Style</BrandButton>
    );
    expect(screen.getByText("Custom Style")).toBeInTheDocument();
  });

  it("renders as a submit button", () => {
    renderWithRouter(<BrandButton type="submit">Submit</BrandButton>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("renders as a button type (not submit)", () => {
    renderWithRouter(<BrandButton type="button">Button</BrandButton>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");
  });

  it("renders with full width", () => {
    renderWithRouter(<BrandButton fullWidth>Full Width</BrandButton>);
    // fullWidth applies sx style, not a specific attribute
    expect(screen.getByText("Full Width")).toBeInTheDocument();
  });

  it("renders as a router link when `to` is set (real href for open in new tab)", () => {
    renderWithRouter(
      <BrandButton to="/portal/orders/invoice/inv-1" variant="outlined">
        View Invoice
      </BrandButton>
    );
    const link = screen.getByRole("link", { name: /View Invoice/i });
    expect(link).toHaveAttribute("href", "/portal/orders/invoice/inv-1");
  });
});
