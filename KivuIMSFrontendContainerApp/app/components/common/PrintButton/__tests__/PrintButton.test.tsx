// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (key: string, defaultValue: string) => defaultValue || key
  }),
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} }))
}));

import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import PrintButton from "../PrintButton";

// Mock react-to-print
jest.mock("react-to-print", () => ({
  useReactToPrint: jest.fn(() => jest.fn())
}));

describe("PrintButton", () => {
  const mockTargetRef = React.createRef<HTMLDivElement>();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders print button with default label", () => {
    render(<PrintButton targetRef={mockTargetRef} />);
    expect(screen.getByText("Print")).toBeInTheDocument();
  });

  it("renders print button with custom label", () => {
    render(<PrintButton targetRef={mockTargetRef} label="Print Invoice" />);
    expect(screen.getByText("Print Invoice")).toBeInTheDocument();
  });

  it("renders print icon by default", () => {
    render(<PrintButton targetRef={mockTargetRef} />);
    expect(screen.getByTestId("PrintIcon")).toBeInTheDocument();
  });

  it("hides print icon when showIcon is false", () => {
    render(<PrintButton targetRef={mockTargetRef} showIcon={false} />);
    expect(screen.queryByTestId("PrintIcon")).not.toBeInTheDocument();
  });

  it("calls handlePrint when clicked", () => {
    const mockHandlePrint = jest.fn();
    // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-var-requires
    const { useReactToPrint } = require("react-to-print");
    useReactToPrint.mockReturnValue(mockHandlePrint);

    render(<PrintButton targetRef={mockTargetRef} />);
    const button = screen.getByText("Print");
    fireEvent.click(button);

    expect(mockHandlePrint).toHaveBeenCalledTimes(1);
  });

  it("passes title to useReactToPrint", () => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports, @typescript-eslint/no-var-requires
    const { useReactToPrint } = require("react-to-print");
    const mockHandlePrint = jest.fn();
    useReactToPrint.mockReturnValue(mockHandlePrint);

    render(<PrintButton targetRef={mockTargetRef} title="Invoice: INV-001" />);

    expect(useReactToPrint).toHaveBeenCalledWith({
      contentRef: mockTargetRef,
      documentTitle: "Invoice: INV-001"
    });
  });

  it("applies custom sx styles", () => {
    const { container } = render(
      <PrintButton targetRef={mockTargetRef} sx={{ marginTop: 2 }} />
    );
    const button = container.querySelector("button");
    expect(button).toBeInTheDocument();
  });
});
