import { BaseOrderDocument } from "../../Orders/types/common";
import { PaymentMethod } from "../enums/paymentMethod";

export interface Payment extends BaseOrderDocument {
  paymentNumber: string; // Auto-generated (e.g., PAY-001)
  invoiceId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: string;
  transactionReference?: string;
  notes?: string;
  currency: string;
}

export interface PaymentFormData {
  invoiceId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentDate: string;
  transactionReference?: string;
  notes?: string;
}
