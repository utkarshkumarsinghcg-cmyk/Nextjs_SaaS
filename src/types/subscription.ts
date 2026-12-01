export type SubscriptionStatus = "Active" | "Paused" | "Cancelled" | "Past Due";

export interface SubscriptionItem {
  _id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  priceId: string;
  planName: string;
  amount: number;
  currency: string;
  billingInterval: "monthly" | "yearly" | "one-time";
  startDate: string;
  nextBillingDate: string;
  status: SubscriptionStatus;
  createdAt: string;
}

export interface CreateSubscriptionInput {
  customerId: string;
  priceId: string;
  startDate: string;
  nextBillingDate: string;
  status: SubscriptionStatus;
}

