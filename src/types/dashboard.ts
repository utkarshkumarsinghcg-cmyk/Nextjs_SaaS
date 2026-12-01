export interface DashboardStats {
  totalRevenue: number;
  revenueGrowth: number;
  mrr: number;
  mrrGrowth: number;
  activeSubscriptions: number;
  subscriptionGrowth: number;
  pendingInvoices: number;
  pendingInvoicesAmount: number;
}

export interface RevenueTrendItem {
  month: string;
  revenue: number;
  mrr: number;
}

export interface UpcomingRenewal {
  id: string;
  customerName: string;
  customerEmail: string;
  planName: string;
  amount: number;
  nextBillingDate: string;
  billingInterval: "monthly" | "yearly";
  status: "Active" | "Past Due";
}

export interface RecentInvoiceItem {
  id: string;
  invoiceNumber: string;
  customerName: string;
  amount: number;
  status: "Paid" | "Pending" | "Overdue" | "Draft";
  dueDate: string;
}

