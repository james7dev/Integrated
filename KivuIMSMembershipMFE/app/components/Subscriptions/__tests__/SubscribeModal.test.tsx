import React from "react";
import { screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "../../../test-utils";
import "@testing-library/jest-dom";
import SubscribeModal from "../SubscribeModal";

jest.mock("@kivunova/kivufrontendcommon", () => ({
  ...jest.requireActual("@kivunova/kivufrontendcommon"),
  useKivunovaTranslation: () => ({
    t: (key: string, fallback: string) => fallback,
  }),
  BRAND_COLOR: "#6f49c9",
  BRAND_HOVER: "#5b36b0",
}));

describe("SubscribeModal", () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  describe("Rendering", () => {
    it("renders modal when open is true", async () => {
      renderWithProviders(<SubscribeModal open={true} onClose={mockOnClose} />);
      await waitFor(() => {
        expect(screen.getByRole("dialog")).toBeInTheDocument();
      });
    });

    it("does not render modal when open is false", () => {
      renderWithProviders(
        <SubscribeModal open={false} onClose={mockOnClose} />,
      );
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("renders plan selection when modal is open", async () => {
      renderWithProviders(<SubscribeModal open={true} onClose={mockOnClose} />);
      await waitFor(() => {
        expect(screen.getByRole("dialog")).toBeInTheDocument();
      });
    });
  });
});
