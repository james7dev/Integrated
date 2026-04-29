import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import "@testing-library/jest-dom";
import NoPlanFound from "../NoPlanFound";

const theme = createTheme();

jest.mock("../AddPlanModal", () => {
  return function AddPlanModal({
    open,
    onClose,
  }: {
    open: boolean;
    onClose: () => void;
  }) {
    return open ? (
      <div data-testid="add-plan-modal">
        <button onClick={onClose}>Close</button>
      </div>
    ) : null;
  };
});

jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#6f49c9",
  BRAND_HOVER: "#5b36b0",
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback,
  }),
}));

const renderWithProviders = (ui: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <ThemeProvider theme={theme}>{ui}</ThemeProvider>
    </BrowserRouter>,
  );
};

describe("NoPlanFound", () => {
  describe("Rendering", () => {
    it("renders no plans found message", () => {
      renderWithProviders(<NoPlanFound />);
      expect(screen.getByText(/No plans found/i)).toBeInTheDocument();
    });

    it("renders description text", () => {
      renderWithProviders(<NoPlanFound />);
      expect(
        screen.getByText(
          /It looks like there are no subscription plans configured yet/i,
        ),
      ).toBeInTheDocument();
      expect(
        screen.getByText(/Click below to create your first plan/i),
      ).toBeInTheDocument();
    });

    it("renders Create New Plan button", () => {
      renderWithProviders(<NoPlanFound />);
      expect(
        screen.getByRole("button", { name: /create new plan/i }),
      ).toBeInTheDocument();
    });
  });

  describe("Interactions", () => {
    it("opens modal when Create New Plan button is clicked", async () => {
      const user = userEvent.setup();
      renderWithProviders(<NoPlanFound />);

      const button = screen.getByRole("button", { name: /create new plan/i });
      await user.click(button);

      expect(screen.getByTestId("add-plan-modal")).toBeInTheDocument();
    });

    it("calls onAddClick when provided and button is clicked", async () => {
      const mockOnAddClick = jest.fn();
      const user = userEvent.setup();
      renderWithProviders(<NoPlanFound onAddClick={mockOnAddClick} />);

      const button = screen.getByRole("button", { name: /create new plan/i });
      await user.click(button);

      expect(mockOnAddClick).toHaveBeenCalledTimes(1);
    });
  });
});
