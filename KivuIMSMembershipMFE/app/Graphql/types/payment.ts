// API response types for Payments (match proxy GraphQL schema)

export interface Payment {
  paymentId: string;
  companyId: string;
  subscriptionId: string;
  paymentMethod: string;
  paymentStatus: string;
  amount: number;
  currency: string;
  transactionId?: string | null;
  phoneNumber?: string | null;
  countryCode?: string | null;
  cardLastFour?: string | null;
  cardBrand?: string | null;
  failureReason?: string | null;
  paidAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** companyId is taken from JWT on the backend. */
export interface ListPaymentsInput {
  subscriptionId?: string;
}

export interface ListPaymentsResponse {
  listPayments: {
    code: string;
    paymentList: Payment[];
  };
}

export interface GetPaymentInput {
  paymentId: string;
}

export interface GetPaymentResponse {
  getPayment: {
    code: string;
    payment: Payment | null;
  };
}
