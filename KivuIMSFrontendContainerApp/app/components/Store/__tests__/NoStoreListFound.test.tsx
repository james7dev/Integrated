import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import NoStoreListFound from "../NoStoreListFound";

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

jest.mock("../AddStoreModal", () => ({
  __esModule: true,
  default: ({ open, onClose }: { open: boolean; onClose: () => void }) =>
    open ? (
      <div data-testid="add-store-modal">
        <button onClick={onClose}>Close Modal</button>
      </div>
    ) : null
}));

describe("NoStoreListFound", () => {
  const theme = createTheme();

  const renderComponent = () => {
    return render(
      <ThemeProvider theme={theme}>
        <NoStoreListFound />
      </ThemeProvider>
    );
  };

  describe("Rendering", () => {
    it("renders the heading text", () => {
      renderComponent();
      expect(screen.getByText("No Store found")).toBeInTheDocument();
    });

    it("renders the description text", () => {
      renderComponent();
      expect(
        screen.getByText(
          (_, element) =>
            element?.tagName === "P" &&
            element.textContent?.includes(
              "It looks like there are no stores in your company yet."
            ) &&
            element.textContent?.includes(
              "Click below to add your first store."
            )
        )
      ).toBeInTheDocument();
    });

    it("renders the Add new store button", () => {
      renderComponent();
      expect(
        screen.getByRole("button", { name: "Add new store" })
      ).toBeInTheDocument();
    });

    it("does not render AddStoreModal by default", () => {
      renderComponent();
      expect(screen.queryByTestId("add-store-modal")).not.toBeInTheDocument();
    });
  });

  describe("Interactions", () => {
    it("opens AddStoreModal when Add new store button is clicked", async () => {
      renderComponent();

      fireEvent.click(screen.getByRole("button", { name: "Add new store" }));

      await waitFor(() => {
        expect(screen.getByTestId("add-store-modal")).toBeInTheDocument();
      });
    });

    it("closes AddStoreModal when onClose is called", async () => {
      renderComponent();

      fireEvent.click(screen.getByRole("button", { name: "Add new store" }));

      await waitFor(() => {
        expect(screen.getByTestId("add-store-modal")).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole("button", { name: "Close Modal" }));

      await waitFor(() => {
        expect(screen.queryByTestId("add-store-modal")).not.toBeInTheDocument();
      });
    });
  });

  describe("Translations", () => {
    it("renders translated heading", () => {
      renderComponent();
      expect(screen.getByText("No Store found")).toBeInTheDocument();
    });

    it("renders translated description lines", () => {
      renderComponent();
      expect(
        screen.getByText(
          (_, element) =>
            element?.tagName === "P" &&
            element.textContent?.includes(
              "It looks like there are no stores in your company yet."
            ) &&
            element.textContent?.includes(
              "Click below to add your first store."
            )
        )
      ).toBeInTheDocument();
    });

    it("renders translated button label", () => {
      renderComponent();
      expect(
        screen.getByRole("button", { name: "Add new store" })
      ).toBeInTheDocument();
    });
  });
});
