import { Invoice } from "../types/invoice";
import { InvoiceStatus } from "../enums/invoice";

// ─── Default Form Values ──────────────────────────────────────────────────────

export const DefaultInvoiceFormValues: Partial<Invoice> = {
  orderId: "",
  issueDate: new Date().toISOString().split("T")[0],
  subtotalAmount: 0,
  taxAmount: 0,
  totalAmount: 0,
  paidAmount: 0,
  remainingAmount: 0,
  status: InvoiceStatus.UNPAID,
  payments: []
};
