import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import NoCustomerListFound from "../NoCustomerListFound";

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

describe("NoCustomerListFound", () => {
  const theme = createTheme();

  const renderComponent = (onAddClick?: () => void) => {
    return render(
      <ThemeProvider theme={theme}>
        <NoCustomerListFound onAddClick={onAddClick} />
      </ThemeProvider>
    );
  };

  describe("Rendering", () => {
    it("renders the heading text", () => {
      renderComponent();
      expect(screen.getByText("No customers found")).toBeInTheDocument();
    });

    it("renders the description text", () => {
      renderComponent();
      expect(
        screen.getByText("Get started by adding your first customer")
      ).toBeInTheDocument();
    });

    it("renders Add Customer button when onAddClick is provided", () => {
      renderComponent(jest.fn());
      expect(
        screen.getByRole("button", { name: "Add Customer" })
      ).toBeInTheDocument();
    });

    it("does not render Add Customer button when onAddClick is not provided", () => {
      renderComponent();
      expect(
        screen.queryByRole("button", { name: "Add Customer" })
      ).not.toBeInTheDocument();
    });
  });

  describe("Interactions", () => {
    it("calls onAddClick when Add Customer button is clicked", () => {
      const mockOnAddClick = jest.fn();
      renderComponent(mockOnAddClick);

      fireEvent.click(screen.getByRole("button", { name: "Add Customer" }));

      expect(mockOnAddClick).toHaveBeenCalledTimes(1);
    });
  });

  describe("Translations", () => {
    it("renders translated heading", () => {
      renderComponent();
      expect(screen.getByText("No customers found")).toBeInTheDocument();
    });

    it("renders translated description", () => {
      renderComponent();
      expect(
        screen.getByText("Get started by adding your first customer")
      ).toBeInTheDocument();
    });

    it("renders translated button label", () => {
      renderComponent(jest.fn());
      expect(
        screen.getByRole("button", { name: "Add Customer" })
      ).toBeInTheDocument();
    });
  });
});
