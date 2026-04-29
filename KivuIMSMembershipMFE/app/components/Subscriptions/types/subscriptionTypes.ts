export type SubscriptionStatus =
  | "ACTIVE"
  | "PAST_DUE"
  | "EXPIRED"
  | "CANCELLED";

export interface Subscription {
  subscriptionId: string;
  companyId: string;
  planId: string; // FK → Plan.planId
  billingCycleId?: string; // null for trial
  priceAmount?: number;
  priceCurrency?: string;
  status: SubscriptionStatus;
  subscriptionStartsAt: string;
  subscriptionEndsAt: string;
  nextBillingAt?: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
}

import type { DurationUnit } from "../../Graphql/types/billingCycle";

export interface BillingCycle {
  billingCycleId: string; // PK
  code: string; // MONTHLY, etc.
  label: string; // "1 Month", "3 Months", etc.
  durationValue: number; // 1, 3, 6, 12
  durationUnit: DurationUnit; // DAY | MONTH
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PlanPrice {
  planId: string; // FK → Plan.planId
  billingCycleId: string; // FK → BillingCycle.billingCycleId
  amount: number;
  currency: string; // USD, RWF, etc.
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SubscribeRequest {
  planId: string;
  billingCycleId: string;
  paymentMethod: "CARD" | "MOBILE_MONEY";
}

export interface GetSubscriptionResponse {
  getSubscription: {
    code: string;
    subscription: Subscription;
  };
}

export interface GetSubscriptionListResponse {
  getSubscriptionList: {
    code: string;
    subscriptionList: Subscription[];
  };
}

export interface SubscribeResponse {
  subscribe: {
    code: string;
    subscription: Subscription;
    paymentUrl?: string; // For redirect to payment provider
  };
}

export interface CancelSubscriptionResponse {
  cancelSubscription: {
    code: string;
    subscription: Subscription;
  };
}
