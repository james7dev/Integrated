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
  iremboInvoiceNumber?: string | null;
  iremboPaymentLinkUrl?: string | null;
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

export interface CreateMembershipPaymentInput {
  subscriptionId: string;
  paymentMethod: string;
  transactionId?: string;
  phoneNumber?: string;
  countryCode?: string;
}

export interface CreateMembershipPaymentResponse {
  createMembershipPayment: {
    code: string;
    payment: Payment | null;
  };
}

export interface CreateIremboInvoiceInput {
  paymentId: string;
  language?: string;
}

export interface MembershipIremboInvoice {
  invoiceNumber?: string | null;
  transactionId?: string | null;
  paymentAccountIdentifier?: string | null;
  paymentStatus?: string | null;
  amount?: number | null;
  currency?: string | null;
  type?: string | null;
  paymentLinkUrl?: string | null;
  language?: string | null;
  /** Backend reconciled Irembo PAID — skip widget */
  subscriptionActivated?: boolean | null;
  /** Subscription already active; reconcile was a no-op */
  reconciliationNoOp?: boolean | null;
}

export interface ReconcileIremboPaymentInput {
  subscriptionId: string;
  /** Irembo invoice number from checkout (same as widget `invoiceNumber`). */
  invoiceId: string;
}

export interface ReconcileIremboPaymentResponse {
  reconcileIremboPayment: {
    code: string;
    invoice: MembershipIremboInvoice | null;
  };
}

export interface CreateIremboInvoiceGraphqlResponse {
  createIremboInvoice: {
    code: string;
    invoice: MembershipIremboInvoice | null;
  };
}

export interface InitiateIremboMobileMoneyInput {
  paymentId: string;
  accountIdentifier: string;
  paymentProvider: string;
  transactionReference?: string;
}

export interface InitiateIremboMobileMoneyResponse {
  initiateIremboMobileMoney: {
    code: string;
    data: unknown;
  };
}
