// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  })
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import ProductItemRow from "../ProductItemRow";
import { mockProductItem } from "./testData/mockProductItems";

// Mock QRCodeSVG — component renders <QRCodeSVG value={item?.id} size={50} />
jest.mock("qrcode.react", () => ({
  QRCodeSVG: ({ value }: { value: string }) => (
    <div data-testid="qr-code">{value}</div>
  )
}));

const mockOnView = jest.fn();
const mockOnAddItems = jest.fn();

// mockProductItem.id is undefined in the shared mock data file.
// All tests in this file need a valid id so:
//   - the name cell renders item?.id as a fallback when variationName is blank
//   - onView(item?.id) and onAddItems(item?.id) pass "ITEM-001" not undefined
//   - the QR code mock shows "ITEM-001"
const baseItem = { ...mockProductItem, id: "ITEM-001" };

// ProductItemRow renders a <TableRow> (<tr>) so it must sit inside a valid
// table structure — JSDOM enforces correct HTML table nesting.
const renderRow = (item = baseItem) =>
  render(
    <table>
      <tbody>
        <ProductItemRow
          item={item}
          onView={mockOnView}
          onAddItems={mockOnAddItems}
        />
      </tbody>
    </table>
  );

describe("ProductItemRow", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── Basic render ─────────────────────────────────────────────────────────────

  it("renders product item row correctly", () => {
    const { asFragment } = renderRow();

    // Name cell: variationName is blank/undefined on baseItem → falls back to item?.id
    // QR code mock also renders item?.id as its text content
    const itemIdElements = screen.getAllByText("ITEM-001");
    expect(itemIdElements.length).toBeGreaterThan(0);

    expect(screen.getByText("LOT-2024-111")).toBeInTheDocument();

    // Component renders item.state (not item.status)
    expect(screen.getByText("IN_STOCK")).toBeInTheDocument();

    const qrCode = screen.getByTestId("qr-code");
    expect(qrCode).toBeInTheDocument();
    expect(qrCode).toHaveTextContent("ITEM-001");

    expect(asFragment()).toMatchSnapshot();
  });

  // ── Lot number fallback ───────────────────────────────────────────────────────

  it("displays '-' for missing lot number", () => {
    // {item.lotNumber || "-"} — undefined/falsy → shows dash
    renderRow({ ...baseItem, lotNumber: undefined });

    expect(screen.getByText("-")).toBeInTheDocument();
  });

  // ── variationName / id fallback in name cell ──────────────────────────────────

  it("displays item id in name cell when variationName is blank", () => {
    // variationName empty string → .trim() is "" (falsy) → falls back to item?.id
    renderRow({ ...baseItem, variationName: "" });

    // id appears in name cell and also in QR code mock
    const cells = screen.getAllByText("ITEM-001");
    expect(cells.length).toBeGreaterThan(0);
  });

  it("displays variationName in name cell when it is set", () => {
    renderRow({ ...baseItem, variationName: "Strawberry 500mg" });

    // variationName is truthy after .trim() → renders instead of id
    expect(screen.getByText("Strawberry 500mg")).toBeInTheDocument();
  });

  // ── Actions menu ──────────────────────────────────────────────────────────────

  it("opens menu when MoreVert button is clicked", async () => {
    renderRow();

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(screen.getByText("Add Items in Stock")).toBeInTheDocument();
      expect(screen.getByText("View Details")).toBeInTheDocument();
    });
  });

  it("calls onView with item id when View Details is clicked", async () => {
    renderRow();

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(screen.getByText("View Details")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("View Details"));

    // handleView calls onView(item?.id) — must receive the explicit id, not undefined
    expect(mockOnView).toHaveBeenCalledWith("ITEM-001");
    expect(mockOnView).toHaveBeenCalledTimes(1);
  });

  it("calls onAddItems with item id when Add Items in Stock is clicked", async () => {
    renderRow();

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(screen.getByText("Add Items in Stock")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("Add Items in Stock"));

    // handleAddItems calls onAddItems(item?.id)
    expect(mockOnAddItems).toHaveBeenCalledWith("ITEM-001");
    expect(mockOnAddItems).toHaveBeenCalledTimes(1);
  });

  it("closes menu after an action is selected", async () => {
    renderRow();

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(screen.getByText("View Details")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("View Details"));

    // handleView calls handleClose() → menu unmounts
    await waitFor(() => {
      expect(screen.queryByText("View Details")).not.toBeInTheDocument();
    });
  });

  it("closes menu when backdrop is clicked", async () => {
    renderRow();

    fireEvent.click(screen.getByRole("button"));

    await waitFor(() => {
      expect(screen.getByText("View Details")).toBeInTheDocument();
    });

    // MUI Menu renders an invisible backdrop <div> as a sibling to the paper.
    // Clicking it triggers the Menu's onClose handler.
    // Escape keyDown on document does NOT work in JSDOM because MUI's Portal
    // attaches the key listener to the modal container, not the document root.
    const backdrop = document.querySelector(".MuiBackdrop-root");
    expect(backdrop).toBeInTheDocument();
    fireEvent.click(backdrop!);

    await waitFor(() => {
      expect(screen.queryByText("View Details")).not.toBeInTheDocument();
    });
  });
});
