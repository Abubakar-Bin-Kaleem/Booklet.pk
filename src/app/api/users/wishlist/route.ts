import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireAuth, handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

/** GET the populated wishlist. */
export const GET = handler(async (req: NextRequest) => {
  const auth = requireAuth(req);
  await connectDB();
  const user = await User.findById(auth.id)
    .populate({ path: "wishlist", populate: { path: "seller", select: "name avatar" } })
    .lean();
  return ok({ wishlist: user?.wishlist || [] });
});

/** POST toggles a listing in the wishlist. */
export const POST = handler(async (req: NextRequest) => {
  const auth = requireAuth(req);
  const { listingId } = await req.json();
  if (!listingId) return fail("Missing listing id", 400);

  await connectDB();
  const user = await User.findById(auth.id).select("wishlist");
  if (!user) return fail("User not found", 404);

  const exists = user.wishlist.some((w) => String(w) === listingId);
  if (exists) {
    user.wishlist = user.wishlist.filter((w) => String(w) !== listingId) as any;
  } else {
    user.wishlist.push(listingId as any);
  }
  await user.save();

  return ok({ wishlisted: !exists, wishlist: user.wishlist.map(String) });
});
