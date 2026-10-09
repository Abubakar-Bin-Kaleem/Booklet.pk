import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IPayment extends Document {
  order: Types.ObjectId;
  user: Types.ObjectId;
  amount: number;
  currency: string;
  provider: "stripe" | "jazzcash" | "easypaisa" | "mock";
  providerRef?: string;
  status: "initiated" | "succeeded" | "failed";
  raw?: Record<string, unknown>;
  createdAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "PKR" },
    provider: {
      type: String,
      enum: ["stripe", "jazzcash", "easypaisa", "mock"],
      required: true,
    },
    providerRef: String,
    status: {
      type: String,
      enum: ["initiated", "succeeded", "failed"],
      default: "initiated",
    },
    raw: Schema.Types.Mixed,
  },
  { timestamps: true }
);

const Payment: Model<IPayment> =
  mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);

export default Payment;
