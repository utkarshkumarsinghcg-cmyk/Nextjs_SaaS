export type InvoiceStatus = "Draft" | "Pending" | "Paid" | "Overdue";

export interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface InvoiceItem {
  _id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerBillingAddress: string;
  subscriptionId?: string;
  lineItems: LineItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: InvoiceStatus;
  dueDate: string;
  createdAt: string;
}

export interface CreateInvoiceInput {
  customerId: string;
  lineItems: LineItem[];
  discount: number;
  tax: number;
  dueDate: string;
  status: InvoiceStatus;
}

