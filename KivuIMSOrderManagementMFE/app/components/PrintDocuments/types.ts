/**
 * Presentational props for print layouts. Built by `printDocumentMappers.ts` from
 * GraphQL-shaped frontend models (see `KivuIMSProxyService/.../types.graphqls`:
 * `OrderItem`, `Invoice`, `Receipt`, `Store`, `Customer`, etc.).
 */

/** View-model for one row; source fields map from `OrderItem` (quantity, unitPrice, lineTotal, detail). */
export interface PrintLineItem {
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface ReceiptPrintLayoutProps {
  businessName: string;
  addressLines: string[];
  phone?: string;
  documentTitle?: string;
  dateTimeDisplay: string;
  receiptNumber: string;
  receiptNumberLabel?: string;
  cashierDisplay: string;
  lineItems: PrintLineItem[];
  /** Right column: sale totals (subtotal / tax / total). */
  invoiceSummaryTitle?: string;
  /** Left column: amount paid on this receipt (paired with invoice summary). */
  receiptSectionTitle?: string;
  subtotal: number;
  taxLabel: string;
  taxAmount: number;
  /** Invoice / order total for the sale (not this payment alone). */
  total: number;
  /** Amount for this receipt only (`Receipt.amount` — one row per payment). */
  thisPaymentAmount: number;
  thisPaymentLabel?: string;
  /** Left column label for the payment row (e.g. “Payment method”). */
  paymentMethodLabel?: string;
  paymentMethodDisplay: string;
  thankYouMessage?: string;
  policyMessage?: string;
}

/** Bill-to block; name/lines from `Customer` + GraphQL `Address` when available. */
export interface InvoiceBillTo {
  name: string;
  lines: string[];
}

/** View-model row; same numeric source as `OrderItem` as for `PrintLineItem`. */
export interface InvoicePrintLineItem {
  description: string;
  qty: number;
  rate: number;
  amount: number;
}

export interface InvoicePrintLayoutProps {
  businessName: string;
  addressLines: string[];
  email?: string;
  phone?: string;
  invoiceNumber: string;
  billTo: InvoiceBillTo | null;
  invoiceDateDisplay: string;
  dueDateDisplay?: string;
  lineItems: InvoicePrintLineItem[];
  subtotal: number;
  discountLabel?: string | null;
  discountAmount?: number | null;
  taxLabel: string;
  taxAmount: number;
  totalDue: number;
  thankYouMessage?: string;
}
