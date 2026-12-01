import mongoose, { Schema, Document, Model } from "mongoose";

interface ILineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface IInvoice extends Document {
  customer: mongoose.Types.ObjectId;
  subscription?: mongoose.Types.ObjectId;
  invoiceNumber: string;
  lineItems: ILineItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  status: "Draft" | "Pending" | "Paid" | "Overdue";
  dueDate: Date;
}

const lineItemSchema = new Schema<ILineItem>(
  {
    description: {
      type: String,
      required: true,
      trim: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    _id: false,
  }
);

const invoiceSchema = new Schema<IInvoice>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

    subscription: {
      type: Schema.Types.ObjectId,
      ref: "Subscription",
    },

    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
    },

    lineItems: {
      type: [lineItemSchema],
      required: true,
    },

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },

    discount: {
      type: Number,
      default: 0,
      min: 0,
    },

    tax: {
      type: Number,
      default: 0,
      min: 0,
    },

    total: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["Draft", "Pending", "Paid", "Overdue"],
      default: "Draft",
    },

    dueDate: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Invoice: Model<IInvoice> =
  mongoose.models.Invoice ||
  mongoose.model<IInvoice>("Invoice", invoiceSchema);

export default Invoice;