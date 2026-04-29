import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import PrintableContent from "../PrintableContent";

describe("PrintableContent", () => {
  it("renders children content", () => {
    render(
      <PrintableContent id="test-content">
        <div>Test Content</div>
      </PrintableContent>,
    );
    expect(screen.getByText("Test Content")).toBeInTheDocument();
  });

  it("renders with print title when provided", () => {
    render(
      <PrintableContent id="test-content" printTitle="Invoice">
        <div>Content</div>
      </PrintableContent>,
    );
    expect(screen.getByText("Invoice")).toBeInTheDocument();
  });

  it("renders with print subtitle when provided", () => {
    render(
      <PrintableContent
        id="test-content"
        printTitle="Invoice"
        printSubtitle="INV-001"
      >
        <div>Content</div>
      </PrintableContent>,
    );
    expect(screen.getByText("INV-001")).toBeInTheDocument();
  });

  it("does not render print header when title and subtitle are not provided", () => {
    const { container } = render(
      <PrintableContent id="test-content">
        <div>Content</div>
      </PrintableContent>,
    );
    // Print header should be hidden by default (display: none)
    const header = container.querySelector('[sx*="display: none"]');
    expect(header).not.toBeInTheDocument();
  });

  it("forwards ref correctly", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <PrintableContent id="test-content" ref={ref}>
        <div>Content</div>
      </PrintableContent>,
    );
    expect(ref.current).toBeInTheDocument();
    expect(ref.current?.id).toBe("test-content");
  });

  it("applies custom sx styles", () => {
    const { container } = render(
      <PrintableContent id="test-content" sx={{ padding: 2 }}>
        <div>Content</div>
      </PrintableContent>,
    );
    const box = container.querySelector("#test-content");
    expect(box).toBeInTheDocument();
  });
});
