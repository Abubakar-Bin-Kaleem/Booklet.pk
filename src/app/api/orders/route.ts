import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Order from "@/models/Order";
import { requireAuth, handler, ok } from "@/lib/api-helpers";

export const runtime = "nodejs";

/** GET the current user's orders (newest first). */
export const GET = handler(async (req: NextRequest) => {
  const auth = requireAuth(req);
  await connectDB();
  const orders = await Order.find({ user: auth.id }).sort({ createdAt: -1 }).lean();
  return ok({ orders });
});
