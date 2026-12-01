import mongoose, { Schema, Document, Model } from "mongoose";

export interface IPrice extends Document {
  product: mongoose.Types.ObjectId;
  amount: number;
  currency: string;
  billingInterval: "monthly" | "yearly" | "one-time";
  active: boolean;
}

const priceSchema = new Schema<IPrice>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: "INR",
      uppercase: true,
      trim: true,
    },
    billingInterval: {
      type: String,
      enum: ["monthly", "yearly", "one-time"],
      required: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Price: Model<IPrice> =
  mongoose.models.Price ||
  mongoose.models.price ||
  mongoose.model<IPrice>("Price", priceSchema);

export default Price;
