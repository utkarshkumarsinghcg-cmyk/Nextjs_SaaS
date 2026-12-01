export type PaymentMethod = "Cash" | "UPI" | "Bank Transfer" | "Card";

export type PaymentStatus = "Successful" | "Pending" | "Failed";

export interface PaymentItem {
  _id: string;
  paymentId: string;
  invoiceId?: string;
  invoiceNumber: string;
  customerName: string;
  amount: number;
  paymentDate: string;
  method: PaymentMethod;
  status: PaymentStatus;
  referenceId: string;
  createdAt: string;
}

export interface RecordPaymentInput {
  invoiceNumber: string;
  customerName: string;
  amount: number;
  paymentDate: string;
  method: PaymentMethod;
  status: PaymentStatus;
  referenceId?: string;
}

