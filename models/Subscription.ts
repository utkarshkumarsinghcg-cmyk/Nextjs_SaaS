import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISubscription extends Document {
  customer: mongoose.Types.ObjectId;
  price: mongoose.Types.ObjectId;
  startDate: Date;
  nextBillingDate: Date;
  status: "Active" | "Paused" | "Cancelled" | "Past Due";
}

const subscriptionSchema = new Schema<ISubscription>(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },
    price: {
      type: Schema.Types.ObjectId,
      ref: "Price",
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    nextBillingDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["Active", "Paused", "Cancelled", "Past Due"],
      default: "Active",
    },
  },
  { timestamps: true }
);

const Subscription: Model<ISubscription> =
  mongoose.models.Subscription ||
  mongoose.model<ISubscription>("Subscription", subscriptionSchema);

export default Subscription;
