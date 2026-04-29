import { PaymentMethod, PaymentProvider } from "../enums/paymentEnums";

export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED";

export interface Payment {
  paymentId: string;
  companyId: string;
  subscriptionId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  provider: PaymentProvider;
  providerReference?: string;
  status: PaymentStatus;
  createdAt: string;
  confirmedAt?: string;
}

export interface GetPaymentListResponse {
  getPaymentList: {
    code: string;
    paymentList: Payment[];
  };
}

export interface GetPaymentDetailResponse {
  getPaymentDetail: {
    code: string;
    payment: Payment;
  };
}
