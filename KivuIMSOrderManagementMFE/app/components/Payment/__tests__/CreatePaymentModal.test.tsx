// Mock @kivunova/kivufrontendcommon before any imports
jest.mock("@kivunova/kivufrontendcommon", () => ({
  BRAND_COLOR: "#1976d2",
  BRAND_HOVER: "#1565c0",
  useKivunovaTranslation: () => ({
    t: (_key: string, fallback: string) => fallback
  }),
  fetchGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  uploadFileGraphQL: jest.fn(() => Promise.resolve({ data: {} })),
  AlertBannerContext: {
    _context: {},
    Provider: ({ children }: { children: React.ReactNode }) => children
  }
}));

jest.mock("../../../hooks/api/useInvoice", () => ({
  useRecordPayment: () => ({
    mutateAsync: jest.fn().mockResolvedValue({}),
    isPending: false
  })
}));

jest.mock("../enums/paymentMethod", () => ({
  PaymentMethod: {
    CASH: "CASH",
    BANK_TRANSFER: "BANK_TRANSFER"
  },
  PaymentMethodLabels: {
    CASH: "Cash",
    BANK_TRANSFER: "Bank Transfer"
  }
}));

// Mock react-redux to avoid needing a real store
jest.mock("react-redux", () => ({
  ...jest.requireActual("react-redux"),
  useDispatch: () => jest.fn(),
  useSelector: () => ({
    id: "user-1",
    companyId: "company-1",
    storeId: "store-1"
  })
}));

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import CreatePaymentModal from "../CreatePaymentModal";
import { Invoice } from "../../Invoice/types/invoice";

const mockOnClose = jest.fn();

const mockInvoice: Partial<Invoice> = {
  id: "INV-001",
  invoiceId: "INV-001",
  invoiceNumber: "INV-2024-001",
  amountDue: 500.0,
  remainingAmount: 500.0,
  currency: "USD"
};

const renderComponent = (open = true) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <CreatePaymentModal
        open={open}
        onClose={mockOnClose}
        invoice={mockInvoice as Invoice}
      />
    </QueryClientProvider>
  );
};

describe("CreatePaymentModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders the modal title when open", () => {
    renderComponent();

    expect(
      screen.getByRole("heading", { name: "Create Payment" })
    ).toBeInTheDocument();
  });

  it("renders the invoice number", () => {
    renderComponent();

    expect(screen.getByText(/INV-2024-001/)).toBeInTheDocument();
  });

  it("renders the amount due", () => {
    renderComponent();

    expect(screen.getByText(/Amount Due/i)).toBeInTheDocument();
    expect(screen.getByText(/500.00/)).toBeInTheDocument();
  });

  it("renders all form fields", () => {
    renderComponent();

    expect(screen.getByLabelText(/Payment Amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Payment Method/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Payment Date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Transaction Reference/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Notes/i)).toBeInTheDocument();
  });

  it("renders Cancel and Create Payment buttons", () => {
    renderComponent();

    expect(screen.getByRole("button", { name: /Cancel/i })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Create Payment/i })
    ).toBeInTheDocument();
  });

  it("calls onClose when Cancel button is clicked", () => {
    renderComponent();

    fireEvent.click(screen.getByRole("button", { name: /Cancel/i }));

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when the close icon button is clicked", () => {
    renderComponent();

    const iconButtons = screen
      .getAllByRole("button")
      .filter((btn) => !btn.textContent?.trim());
    fireEvent.click(iconButtons[0]);

    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("pre-fills the amount field with the invoice amount due", () => {
    renderComponent();

    const amountInput = screen.getByLabelText(
      /Payment Amount/i
    ) as HTMLInputElement;
    expect(amountInput.value).toBe("500");
  });

  it("shows an error when payment amount exceeds amount due", async () => {
    renderComponent();

    const amountInput = screen.getByLabelText(/Payment Amount/i);
    fireEvent.change(amountInput, { target: { value: "600" } });

    await waitFor(() => {
      expect(screen.getByText(/exceeds amount due/i)).toBeInTheDocument();
    });
  });

  it("disables the submit button when payment amount exceeds amount due", async () => {
    renderComponent();

    const amountInput = screen.getByLabelText(/Payment Amount/i);
    fireEvent.change(amountInput, { target: { value: "600" } });

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /Create Payment/i })
      ).toBeDisabled();
    });
  });

  it("does not render modal content when closed", () => {
    renderComponent(false);

    expect(
      screen.queryByRole("heading", { name: "Create Payment" })
    ).not.toBeInTheDocument();
  });
});
