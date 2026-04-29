jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  useKivunovaTranslation: () => ({
    t: (_key: string, defaultValue: string) => defaultValue
  })
}));

jest.mock("framer-motion", () => ({
  motion: {
    // eslint-disable-next-line react/display-name
    div: React.forwardRef(
      (
        { children, ...props }: React.HTMLAttributes<HTMLDivElement>,
        ref: React.Ref<HTMLDivElement>
      ) => (
        <div ref={ref} {...props}>
          {children}
        </div>
      )
    )
  }
}));

const mockScanMutateAsync = jest.fn();
const mockConfirmMutateAsync = jest.fn();
let mockScanIsPending = false;
let mockConfirmIsPending = false;

jest.mock("../../../../hooks/api/useSalesOrder", () => {
  const actual = jest.requireActual<
    typeof import("../../../../hooks/api/useSalesOrder")
  >("../../../../hooks/api/useSalesOrder");
  return {
    ...actual,
    useScanOrderItem: () => ({
      mutateAsync: mockScanMutateAsync,
      isPending: mockScanIsPending
    }),
    useConfirmOrderItem: () => ({
      mutateAsync: mockConfirmMutateAsync,
      isPending: mockConfirmIsPending
    })
  };
});

jest.mock("../../../../hooks/useBarcodeScanner", () => ({
  useBarcodeScanner: jest.fn()
}));

jest.mock("../QuantityConfirmModal", () => ({
  __esModule: true,
  default: ({
    open,
    onClose,
    onConfirm,
    productName,
    remainingQuantity,
    unit,
    isLoading
  }: {
    open: boolean;
    onClose: () => void;
    onConfirm: (q: number) => void;
    productName: string;
    remainingQuantity: number;
    unit: string;
    isLoading: boolean;
  }) =>
    open ? (
      <div data-testid="quantity-confirm-modal">
        <span>{productName}</span>
        <span data-testid="qcm-remaining">{remainingQuantity}</span>
        <span data-testid="qcm-unit">{unit}</span>
        <span data-testid="qcm-loading">{String(isLoading)}</span>
        <button onClick={onClose}>QCM Close</button>
        <button onClick={() => onConfirm(3)}>QCM Confirm</button>
      </div>
    ) : null
}));

jest.mock("../MeasurementConfirmModal", () => ({
  __esModule: true,
  default: ({
    open,
    onClose,
    onConfirm,
    productName,
    isLoading
  }: {
    open: boolean;
    onClose: () => void;
    onConfirm: (q: number) => void;
    productName: string;
    isLoading: boolean;
  }) =>
    open ? (
      <div data-testid="measurement-confirm-modal">
        <span>{productName}</span>
        <span data-testid="mcm-loading">{String(isLoading)}</span>
        <button onClick={onClose}>MCM Close</button>
        <button onClick={() => onConfirm(7.5)}>MCM Confirm</button>
      </div>
    ) : null
}));

jest.mock("../../../common/BrandButton/BrandButton", () => ({
  __esModule: true,
  default: ({
    children,
    onClick
  }: {
    children: React.ReactNode;
    onClick: () => void;
  }) => <button onClick={onClick}>{children}</button>
}));

jest.mock("@mui/material/useMediaQuery", () => jest.fn(() => false));

jest.mock("../../utils/keyboardUtils", () => ({
  isEnterKey: (e: React.KeyboardEvent) => e.key === "Enter"
}));

import React from "react";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  act
} from "@testing-library/react";
import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import OrderBarcodeScanner from "../OrderBarcodeScanner";
import { useBarcodeScanner } from "../../../../hooks/useBarcodeScanner";
import { OrderStatus } from "../../enums/orderStatus";
import { SCANABLE_STATUSES } from "../../constants";

// ── Helpers ───────────────────────────────────────────────────────────────────

const SCANABLE_STATUS = SCANABLE_STATUSES[0] as OrderStatus;

const defaultProps = {
  orderId: "ORDER-001",
  orderStatus: SCANABLE_STATUS,
  onOrderUpdated: jest.fn(),
  onRefetch: jest.fn()
};

const renderScanner = (
  overrides: Partial<typeof defaultProps> & Record<string, unknown> = {}
) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } }
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <OrderBarcodeScanner {...defaultProps} {...overrides} />
    </QueryClientProvider>
  );
};

/** Matches `useScanOrderItem` → `ScanResult | null` (not raw GraphQL envelope). */
const mockScanSuccess = () =>
  mockScanMutateAsync.mockResolvedValue({
    type: "ITEM_ADDED",
    sellingMode: "SINGLE_ITEM",
    orderLine: null,
    subtotalAmount: null,
    taxAmount: null,
    totalAmount: null,
    productItemId: null,
    productName: null,
    unit: null,
    remainingQuantity: null,
    measureType: null
  });

const mockScanRequiresQuantity = (
  overrides: Partial<{
    productItemId: string;
    remainingQuantity: number;
    isMeasurement: boolean;
  }> = {}
) =>
  mockScanMutateAsync.mockResolvedValue({
    type: "QUANTITY_REQUIRED",
    sellingMode: "UNIT_BASED",
    orderLine: null,
    subtotalAmount: null,
    taxAmount: null,
    totalAmount: null,
    productItemId: overrides.productItemId ?? "PROD-001",
    productName: overrides.productItemId ?? "PROD-001",
    unit: "units",
    remainingQuantity: overrides.remainingQuantity ?? 10,
    measureType: null
  });

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("OrderBarcodeScanner", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockScanIsPending = false;
    mockConfirmIsPending = false;
    mockScanMutateAsync.mockResolvedValue(null);
    mockConfirmMutateAsync.mockResolvedValue(null);
  });

  // ── Visibility ──────────────────────────────────────────────────────────────

  it("renders the scan input and Add Item button when scanning is enabled", () => {
    renderScanner();

    expect(screen.getByLabelText("Barcode scan input")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add Item" })
    ).toBeInTheDocument();
  });

  it("renders nothing when orderId is missing", () => {
    renderScanner({ orderId: undefined });

    expect(
      screen.queryByLabelText("Barcode scan input")
    ).not.toBeInTheDocument();
  });

  it("renders nothing when orderStatus is not scannable", () => {
    renderScanner({ orderStatus: "CANCELLED" as OrderStatus });

    expect(
      screen.queryByLabelText("Barcode scan input")
    ).not.toBeInTheDocument();
  });

  it("renders nothing when disabled is true", () => {
    renderScanner({ disabled: true });

    expect(
      screen.queryByLabelText("Barcode scan input")
    ).not.toBeInTheDocument();
  });

  it("renders custom placeholder text", () => {
    renderScanner({ placeholder: "Scan here please" });

    expect(screen.getByPlaceholderText("Scan here please")).toBeInTheDocument();
  });

  // ── useBarcodeScanner hook wiring ───────────────────────────────────────────

  it("calls useBarcodeScanner with enabled: true when scanning is enabled", () => {
    renderScanner();

    expect(useBarcodeScanner).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({ enabled: true })
    );
  });

  it("calls useBarcodeScanner with enabled: false when disabled", () => {
    renderScanner({ disabled: true });

    expect(useBarcodeScanner).toHaveBeenCalledWith(
      expect.any(Function),
      expect.objectContaining({ enabled: false })
    );
  });

  // ── Manual input via Enter key ──────────────────────────────────────────────

  it("calls scanOrderItem when Enter is pressed with a non-empty value", async () => {
    mockScanSuccess();
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BARCODE-123" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(mockScanMutateAsync).toHaveBeenCalledWith({
        orderId: "ORDER-001",
        productItemId: "BARCODE-123"
      });
    });
  });

  it("does not call scanOrderItem when Enter is pressed with empty input", async () => {
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(mockScanMutateAsync).not.toHaveBeenCalled();
    });
  });

  it("does not call scanOrderItem when a non-Enter key is pressed", async () => {
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BARCODE-123" } });
    fireEvent.keyDown(input, { key: "Tab" });

    await waitFor(() => {
      expect(mockScanMutateAsync).not.toHaveBeenCalled();
    });
  });

  it("trims whitespace from barcode before calling scan", async () => {
    mockScanSuccess();
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "  BARCODE-999  " } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(mockScanMutateAsync).toHaveBeenCalledWith(
        expect.objectContaining({ productItemId: "BARCODE-999" })
      );
    });
  });

  // ── Add Item button ─────────────────────────────────────────────────────────

  it("calls scanOrderItem when Add Item button is clicked with a value", async () => {
    mockScanSuccess();
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BTN-BARCODE" } });
    fireEvent.click(screen.getByRole("button", { name: "Add Item" }));

    await waitFor(() => {
      expect(mockScanMutateAsync).toHaveBeenCalledWith({
        orderId: "ORDER-001",
        productItemId: "BTN-BARCODE"
      });
    });
  });

  it("does not call scanOrderItem when Add Item is clicked with empty input", async () => {
    renderScanner();

    fireEvent.click(screen.getByRole("button", { name: "Add Item" }));

    await waitFor(() => {
      expect(mockScanMutateAsync).not.toHaveBeenCalled();
    });
  });

  // ── Scan success: item added ────────────────────────────────────────────────

  it("calls onRefetch after successful item-added scan", async () => {
    mockScanSuccess();
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BARCODE-OK" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(defaultProps.onRefetch).toHaveBeenCalled();
    });
  });

  it("does not open any modal after a direct item entry scan", async () => {
    mockScanSuccess();
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BARCODE-DIRECT" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(
        screen.queryByTestId("quantity-confirm-modal")
      ).not.toBeInTheDocument();
    });
  });

  // ── Scan → QuantityConfirmModal ─────────────────────────────────────────────

  it("opens QuantityConfirmModal when scan returns remainingQuantity", async () => {
    mockScanRequiresQuantity();
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BARCODE-QTY" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(screen.getByTestId("quantity-confirm-modal")).toBeInTheDocument();
    });
  });

  it("passes productName and remainingQuantity to QuantityConfirmModal", async () => {
    mockScanRequiresQuantity({
      productItemId: "PROD-XYZ",
      remainingQuantity: 25
    });
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BARCODE-QTY" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(screen.getByText("PROD-XYZ")).toBeInTheDocument();
      expect(screen.getByTestId("qcm-remaining")).toHaveTextContent("25");
    });
  });

  it("closes QuantityConfirmModal when onClose is called", async () => {
    mockScanRequiresQuantity();
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BARCODE-QTY" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() =>
      expect(screen.getByTestId("quantity-confirm-modal")).toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole("button", { name: "QCM Close" }));

    await waitFor(() => {
      expect(
        screen.queryByTestId("quantity-confirm-modal")
      ).not.toBeInTheDocument();
    });
  });

  it("calls confirmOrderItem when QuantityConfirmModal confirms", async () => {
    mockScanRequiresQuantity({ productItemId: "PROD-001" });
    mockConfirmMutateAsync.mockResolvedValue({
      type: "ITEM_ADDED",
      sellingMode: "SINGLE_ITEM",
      orderLine: null,
      subtotalAmount: null,
      taxAmount: null,
      totalAmount: null,
      productItemId: null,
      productName: null,
      unit: null,
      remainingQuantity: null,
      measureType: null
    });
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BARCODE-QTY" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() =>
      expect(screen.getByTestId("quantity-confirm-modal")).toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole("button", { name: "QCM Confirm" }));

    await waitFor(() => {
      expect(mockConfirmMutateAsync).toHaveBeenCalledWith({
        orderId: "ORDER-001",
        productItemId: "PROD-001",
        quantity: 3
      });
    });
  });

  it("closes QuantityConfirmModal and calls onRefetch after confirm", async () => {
    mockScanRequiresQuantity();
    mockConfirmMutateAsync.mockResolvedValue({
      type: "ITEM_ADDED",
      sellingMode: "SINGLE_ITEM",
      orderLine: null,
      subtotalAmount: null,
      taxAmount: null,
      totalAmount: null,
      productItemId: null,
      productName: null,
      unit: null,
      remainingQuantity: null,
      measureType: null
    });
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BARCODE-QTY" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() =>
      expect(screen.getByTestId("quantity-confirm-modal")).toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole("button", { name: "QCM Confirm" }));

    await waitFor(() => {
      expect(
        screen.queryByTestId("quantity-confirm-modal")
      ).not.toBeInTheDocument();
      expect(defaultProps.onRefetch).toHaveBeenCalled();
    });
  });

  it("passes confirmOrderItem.isPending to QuantityConfirmModal as isLoading", async () => {
    mockScanRequiresQuantity();
    mockConfirmIsPending = true;
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BARCODE-QTY" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(screen.getByTestId("qcm-loading")).toHaveTextContent("true");
    });
  });

  // ── Scan → MeasurementConfirmModal ──────────────────────────────────────────

  it("opens MeasurementConfirmModal when scan type is MEASUREMENT_REQUIRED", async () => {
    mockScanMutateAsync.mockResolvedValue({
      type: "MEASUREMENT_REQUIRED",
      sellingMode: "MEASURED",
      orderLine: null,
      subtotalAmount: null,
      taxAmount: null,
      totalAmount: null,
      productItemId: "MEAS-PROD",
      productName: "Measured Product",
      unit: "kg",
      remainingQuantity: 20,
      measureType: "Weight"
    });

    let capturedHandler: ((barcode: string) => void) | null = null;
    (useBarcodeScanner as jest.Mock).mockImplementation((handler) => {
      capturedHandler = handler;
    });

    renderScanner();

    // Directly invoke the scan handler as the barcode scanner would
    await act(async () => {
      await capturedHandler?.("MEAS-BARCODE");
    });

    await waitFor(() => {
      expect(
        screen.getByTestId("measurement-confirm-modal")
      ).toBeInTheDocument();
    });
  });

  // ── Error handling ──────────────────────────────────────────────────────────

  it("does not crash when scanOrderItem throws", async () => {
    mockScanMutateAsync.mockRejectedValue(new Error("Network error"));
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BAD-BARCODE" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(
        screen.queryByTestId("quantity-confirm-modal")
      ).not.toBeInTheDocument();
      // Scanner input still present — component did not unmount
      expect(screen.getByLabelText("Barcode scan input")).toBeInTheDocument();
    });
  });

  it("does not crash when confirmOrderItem throws", async () => {
    mockScanRequiresQuantity();
    mockConfirmMutateAsync.mockRejectedValue(new Error("Confirm error"));
    renderScanner();

    const input = screen.getByLabelText("Barcode scan input");
    fireEvent.change(input, { target: { value: "BARCODE-QTY" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() =>
      expect(screen.getByTestId("quantity-confirm-modal")).toBeInTheDocument()
    );

    fireEvent.click(screen.getByRole("button", { name: "QCM Confirm" }));

    await waitFor(() => {
      // Modal stays open on error since setPendingConfirm(null) is not reached
      expect(screen.getByLabelText("Barcode scan input")).toBeInTheDocument();
    });
  });

  // ── useBarcodeScanner callback integration ──────────────────────────────────

  it("invokes scanOrderItem when useBarcodeScanner fires its callback", async () => {
    mockScanSuccess();
    let capturedHandler: ((barcode: string) => void) | null = null;
    (useBarcodeScanner as jest.Mock).mockImplementation((handler) => {
      capturedHandler = handler;
    });

    renderScanner();

    await act(async () => {
      await capturedHandler?.("HW-SCANNER-BARCODE");
    });

    expect(mockScanMutateAsync).toHaveBeenCalledWith({
      orderId: "ORDER-001",
      productItemId: "HW-SCANNER-BARCODE"
    });
  });
});
