// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
}));

jest.mock("../../constants", () => ({
  deleteModalStyle: {}
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import DeleteSalesOrderModal from "../DeleteSalesOrderModal";

const mockOnClose = jest.fn();

const mockSalesOrder = {
  id: "SO-001",
  documentNumber: "SO-2024-001"
};

const renderComponent = (open = true) =>
  render(
    <DeleteSalesOrderModal
      open={open}
      onClose={mockOnClose}
      salesOrder={mockSalesOrder as never}
    />
  );

describe("DeleteSalesOrderModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the confirmation message when open", () => {
    renderComponent();

    expect(
      screen.getByText("Do you really want to delete this sales order?")
    ).toBeInTheDocument();
  });

  it("renders the sales order document number", () => {
    renderComponent();

    expect(screen.getByText(/SO-2024-001/)).toBeInTheDocument();
  });

  it("renders the undone warning message", () => {
    renderComponent();

    expect(
      screen.getByText("This action cannot be undone.")
    ).toBeInTheDocument();
  });

  it("renders the No and Yes buttons", () => {
    renderComponent();

    expect(screen.getByRole("button", { name: /No/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Yes/i })).toBeInTheDocument();
  });

  it("calls onClose when the No button is clicked", () => {
    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: /No/i }));

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose after confirming deletion with the Yes button", () => {
    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: /Yes/i }));

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("does not render modal content when closed", () => {
    renderComponent(false);

    expect(
      screen.queryByText("Do you really want to delete this sales order?")
    ).not.toBeInTheDocument();
  });
});
