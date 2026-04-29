import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import NoSupplierListFound from "../NoSupplierListFound";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

jest.mock("../../common/AppButton", () => ({
  __esModule: true,
  default: ({
    children,
    onClick
  }: {
    children: React.ReactNode;
    onClick?: () => void;
  }) => <button onClick={onClick}>{children}</button>
}));

describe("NoSupplierListFound", () => {
  const theme = createTheme();

  const renderComponent = (onAddClick?: () => void) => {
    return render(
      <ThemeProvider theme={theme}>
        <NoSupplierListFound onAddClick={onAddClick} />
      </ThemeProvider>
    );
  };

  describe("Rendering", () => {
    it("renders the heading text", () => {
      renderComponent();
      expect(screen.getByText("No suppliers found")).toBeInTheDocument();
    });

    it("renders the description text", () => {
      renderComponent();
      expect(
        screen.getByText("Get started by adding your first supplier")
      ).toBeInTheDocument();
    });

    it("renders Add Supplier button when onAddClick is provided", () => {
      renderComponent(jest.fn());
      expect(
        screen.getByRole("button", { name: "Add Supplier" })
      ).toBeInTheDocument();
    });

    it("does not render Add Supplier button when onAddClick is not provided", () => {
      renderComponent();
      expect(
        screen.queryByRole("button", { name: "Add Supplier" })
      ).not.toBeInTheDocument();
    });
  });

  describe("Interactions", () => {
    it("calls onAddClick when Add Supplier button is clicked", () => {
      const mockOnAddClick = jest.fn();
      renderComponent(mockOnAddClick);

      fireEvent.click(screen.getByRole("button", { name: "Add Supplier" }));

      expect(mockOnAddClick).toHaveBeenCalledTimes(1);
    });

    it("does not throw when onAddClick is not provided", () => {
      expect(() => renderComponent()).not.toThrow();
    });
  });

  describe("Translations", () => {
    it("renders translated heading", () => {
      renderComponent();
      expect(screen.getByText("No suppliers found")).toBeInTheDocument();
    });

    it("renders translated description", () => {
      renderComponent();
      expect(
        screen.getByText("Get started by adding your first supplier")
      ).toBeInTheDocument();
    });

    it("renders translated button label", () => {
      renderComponent(jest.fn());
      expect(
        screen.getByRole("button", { name: "Add Supplier" })
      ).toBeInTheDocument();
    });
  });
});
