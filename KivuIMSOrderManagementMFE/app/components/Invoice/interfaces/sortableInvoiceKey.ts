import { Invoice } from "../types/invoice";

export type SortableInvoiceKey = keyof Pick<
  Invoice,
  "totalAmount" | "paidAmount" | "remainingAmount" | "issueDate" | "status"
>;
