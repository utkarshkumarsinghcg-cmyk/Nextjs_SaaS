import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPayment extends Document {
  invoice: mongoose.Types.ObjectId;
  invioce?: mongoose.Types.ObjectId;
  amount: number;
  paymentDate: Date;
  method: "Cash" | "UPI" | "Bank Transfer" | "Card";
  status: "Successful" | "Pending" | "Failed";
}

const paymentSchema = new Schema<IPayment>(
  {
    invoice: {
      type: Schema.Types.ObjectId,
      ref: "Invoice",
    },
    invioce: {
      type: Schema.Types.ObjectId,
      ref: "Invoice",
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentDate: {
      type: Date,
      default: Date.now,
    },
    method: {
      type: String,
      enum: ["Cash", "UPI", "Bank Transfer", "Card"],
      required: true,
    },
    status: {
      type: String,
      enum: ["Successful", "Successfull", "Pending", "Failed"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

paymentSchema.pre("save", function () {
  if (!this.invoice && this.invioce) {
    this.invoice = this.invioce;
  }
  if (!this.invioce && this.invoice) {
    this.invioce = this.invoice;
  }
});

const Payment: Model<IPayment> =
  mongoose.models.Payment ||
  mongoose.model<IPayment>("Payment", paymentSchema);

export default Payment;
