import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IOrderItem {
  listing: Types.ObjectId;
  title: string;
  price: number;
  coverImage?: string;
}

export interface IOrder extends Document {
  orderNumber: string;
  user: Types.ObjectId;
  items: IOrderItem[];
  subtotal: number;
  total: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "refunded";
  paymentMethod: "stripe" | "jazzcash" | "easypaisa" | "mock";
  paymentRef?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [
      {
        listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
        title: String,
        price: Number,
        coverImage: String,
      },
    ],
    subtotal: { type: Number, required: true },
    total: { type: Number, required: true },
    currency: { type: String, default: "PKR" },
    status: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ["stripe", "jazzcash", "easypaisa", "mock"],
      default: "stripe",
    },
    paymentRef: String,
  },
  { timestamps: true }
);

const Order: Model<IOrder> =
  mongoose.models.Order || mongoose.model<IOrder>("Order", OrderSchema);

export default Order;
