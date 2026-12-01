export interface CustomerItem {
  _id: string;
  name: string;
  email: string;
  phone: string;
  billingAddress: string;
  createdAt: string;
  subscriptionsCount?: number;
  status?: "Active" | "Inactive";
}

export type CustomerFormData = Omit<CustomerItem, "_id" | "createdAt" | "subscriptionsCount" | "status">;

