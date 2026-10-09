import connectDB from "./db";
import Order from "@/models/Order";
import User from "@/models/User";
import Listing from "@/models/Listing";

/**
 * Marks an order paid and grants the buyer access to every purchased listing.
 * Idempotent: re-running on an already-paid order is a no-op.
 */
export async function fulfillOrder(orderId: string, paymentRef?: string) {
  await connectDB();
  const order = await Order.findById(orderId);
  if (!order) throw new Error("Order not found");
  if (order.status === "paid") return order;

  order.status = "paid";
  if (paymentRef) order.paymentRef = paymentRef;
  await order.save();

  const listingIds = order.items.map((i) => i.listing);

  await User.findByIdAndUpdate(order.user, {
    $addToSet: { purchasedBooks: { $each: listingIds } },
  });

  await Listing.updateMany(
    { _id: { $in: listingIds } },
    { $inc: { salesCount: 1 } }
  );

  return order;
}
