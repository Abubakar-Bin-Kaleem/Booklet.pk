import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { requireAuth, handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

/** GET a single order / invoice (owner or admin only). */
export const GET = handler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const auth = requireAuth(req);
  await connectDB();
  const order = await Order.findById(params.id).lean();
  if (!order) return fail("Order not found", 404);
  if (String(order.user) !== auth.id && auth.role !== "admin") {
    return fail("Not your order", 403);
  }
  return ok({ order });
});
