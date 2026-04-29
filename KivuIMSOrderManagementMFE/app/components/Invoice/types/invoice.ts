import { Receipt } from "../../Receipt/types/receipt";
import { InvoiceStatus } from "../enums/invoice";

// ─── Core Entity Types ────────────────────────────────────────────────────────

export interface OrderPayment {
  paymentId: string;
  /** Human-readable identifier (e.g. PAY-001). Backend must add this; fallback is paymentId (UUID). */
  paymentNumber?: string;
  invoiceId: string;
  invoiceNumber: string;
  amount: number;
  paymentDate: string;
  reference: string | null;
  paymentMethod: string;
  createdAt: string;
}

export interface Invoice {
  invoiceId: string;
  invoiceNumber: string;
  orderId: string;
  orderNumber: string;
  companyId: string;
  storeId: string;
  /** Null when the order was created without a customer. */
  customerId: string | null;
  subtotalAmount: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  status: InvoiceStatus;
  issueDate: string;
  createdAt: string;
  payments: OrderPayment[];
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface ListInvoicesInput {
  _empty?: string;
}

export interface GetInvoiceByOrderInput {
  orderId: string;
}

export interface GetInvoiceByIdInput {
  invoiceId: string;
}

export interface IssueInvoiceInput {
  orderId: string;
  issueDate?: string;
}

export interface UpdateInvoiceInput {
  invoiceId: string;
  issueDate?: string;
}

export interface RecordPaymentInput {
  invoiceId: string;
  amount: number;
  paymentDate?: string;
  reference?: string;
  paymentMethod?: string;
}

export interface ListOrderPaymentsInput {
  invoiceId: string;
}

export interface GetOrderPaymentsByOrderInput {
  orderId: string;
}

export interface GetOrderPaymentByIdInput {
  paymentId: string;
}

export interface UpdateOrderPaymentInput {
  paymentId: string;
  amount?: number;
  paymentDate?: string;
  reference?: string;
  paymentMethod?: string;
}

export interface DeleteOrderPaymentInput {
  paymentId: string;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface ListInvoicesResponse {
  listInvoices: {
    code: string;
    invoices: Invoice[];
  };
}

export interface ListInvoicesByStoreResponse {
  listInvoicesByStore: {
    code: string;
    invoices: Invoice[];
  };
}

export interface GetInvoiceByOrderResponse {
  getInvoiceByOrder: {
    code: string;
    invoice: Invoice | null;
  };
}

export interface GetInvoiceByIdResponse {
  getInvoiceById: {
    code: string;
    invoice: Invoice | null;
  };
}

export interface IssueInvoiceResponse {
  issueInvoice: {
    code: string;
    invoice: Invoice | null;
  };
}

export interface UpdateInvoiceResponse {
  updateInvoice: {
    code: string;
    invoice: Invoice | null;
  };
}

export interface RecordPaymentResponse {
  recordPayment: {
    code: string;
    invoice: Invoice | null;
    receipt: Receipt | null;
  };
}

// Fix 1a: was `listOrderPayments` — must match GraphQL field name
export interface ListOrderPaymentsResponse {
  listInvoicePayments: {
    code: string;
    payments: OrderPayment[];
  };
}

// Fix 1b: was `listOrderPaymentsByOrder` — must match GraphQL field name
export interface ListOrderPaymentsByOrderResponse {
  listInvoicePaymentsByOrder: {
    code: string;
    payments: OrderPayment[];
  };
}

// Fix 1c: was `listOrderPaymentsByCompany` — must match GraphQL field name
export interface ListOrderPaymentsByCompanyResponse {
  listInvoicePaymentsByCompany: {
    code: string;
    payments: OrderPayment[];
  };
}

// Fix 1d: was `listOrderPaymentsByStore` — must match GraphQL field name
export interface ListOrderPaymentsByStoreResponse {
  listInvoicePaymentsByStore: {
    code: string;
    payments: OrderPayment[];
  };
}

// Fix 1e: was `getOrderPaymentById` — must match GraphQL field name
export interface GetOrderPaymentByIdResponse {
  getInvoicePaymentById: {
    code: string;
    payment: OrderPayment | null;
  };
}

// Fix 1f: was `updateOrderPayment` — must match GraphQL field name
export interface UpdateOrderPaymentResponse {
  updateInvoicePayment: {
    code: string;
    payment: OrderPayment | null;
  };
}

// Fix 1g: was `deleteOrderPayment` — must match GraphQL field name
export interface DeletePaymentResponse {
  deleteInvoicePayment: {
    code: string;
  };
}
