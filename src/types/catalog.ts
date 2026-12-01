export interface ProductItem {
  _id: string;
  name: string;
  description: string;
  active: boolean;
  createdAt: string;
  pricingCount?: number;
}

export type ProductFormData = Omit<ProductItem, "_id" | "createdAt" | "pricingCount">;

export type BillingInterval = "monthly" | "yearly" | "one-time";

export interface PriceItem {
  _id: string;
  product: string;
  productName?: string;
  amount: number;
  currency: string;
  billingInterval: BillingInterval;
  active: boolean;
  createdAt: string;
}

export type PriceFormData = Omit<PriceItem, "_id" | "createdAt" | "productName">;

