import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import Payment from "@/models/Payment";
import { requireAuth, handler, ok, fail } from "@/lib/api-helpers";
import { fulfillOrder } from "@/lib/fulfill";

export const runtime = "nodejs";

/**
 * Confirms a mock / local-gateway payment and grants access. In production this
 * would validate the gateway's callback signature (JazzCash hash / EasyPaisa).
 */
export const POST = handler(async (req: NextRequest) => {
  const auth = requireAuth(req);
  const { orderId } = await req.json();
  if (!orderId) return fail("Missing order id", 400);

  await connectDB();
  const order = await Order.findById(orderId);
  if (!order) return fail("Order not found", 404);
  if (String(order.user) !== auth.id) return fail("Not your order", 403);

  await fulfillOrder(orderId, `MOCK-${Date.now()}`);
  await Payment.findOneAndUpdate({ order: orderId }, { status: "succeeded" });

  return ok({ message: "Payment confirmed", orderId });
});
