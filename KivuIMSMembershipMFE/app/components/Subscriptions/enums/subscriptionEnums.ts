export enum SubscriptionStatus {
  ACTIVE = "ACTIVE",
  PAST_DUE = "PAST_DUE",
  EXPIRED = "EXPIRED",
  CANCELLED = "CANCELLED",
}

export enum PaymentMethod {
  CARD = "CARD",
  MOBILE_MONEY = "MOBILE_MONEY",
}

export enum PaymentProvider {
  STRIPE = "STRIPE",
  PAYSTACK = "PAYSTACK",
  FLUTTERWAVE = "FLUTTERWAVE",
  MTN_MOMO = "MTN_MOMO",
  AIRTEL_MONEY = "AIRTEL_MONEY",
}
