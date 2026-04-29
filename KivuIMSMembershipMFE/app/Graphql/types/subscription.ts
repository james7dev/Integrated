// API response types for Subscriptions (match proxy GraphQL schema)

export interface Subscription {
  subscriptionId: string;
  companyId: string;
  planId: string;
  planName: string;
  billingCycleId: string;
  billingCycleCode: string;
  priceAmount?: number | null;
  priceCurrency?: string | null;
  status: string;
  subscriptionStartsAt: string;
  subscriptionEndsAt: string;
  nextBillingAt?: string | null;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
}

/** companyId is taken from JWT on the backend. Pass {} to list for the authenticated company. */
export interface ListSubscriptionsInput {
  _unused?: string;
}

export interface ListSubscriptionsResponse {
  listSubscriptions: {
    code: string;
    subscriptionList: Subscription[];
  };
}

export interface GetSubscriptionInput {
  subscriptionId: string;
}

export interface GetSubscriptionResponse {
  getSubscription: {
    code: string;
    subscription: Subscription | null;
  };
}

export interface CreateSubscriptionInput {
  planId: string;
  billingCycleId: string;
}

export interface CreateSubscriptionResponse {
  createSubscription: {
    code: string;
    subscriptionId: string | null;
  };
}

export interface CancelSubscriptionInput {
  subscriptionId: string;
}

export interface CancelSubscriptionResponse {
  cancelSubscription: {
    code: string;
    subscription: Subscription | null;
  };
}
