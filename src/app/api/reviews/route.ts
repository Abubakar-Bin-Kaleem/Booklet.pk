import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Review from "@/models/Review";
import Listing from "@/models/Listing";
import User from "@/models/User";
import { reviewSchema } from "@/lib/validations";
import { requireAuth, handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

/** POST a review (must have purchased the item) and recompute the average. */
export const POST = handler(async (req: NextRequest) => {
  const auth = requireAuth(req);
  const body = await req.json();
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.errors[0]?.message ?? "Invalid review", 422);

  await connectDB();
  const { listingId, rating, comment } = parsed.data;

  const user = await User.findById(auth.id).select("purchasedBooks");
  const owns = user?.purchasedBooks.some((b) => String(b) === listingId);
  if (!owns && auth.role !== "admin") {
    return fail("You can only review items you have purchased.", 403);
  }

  await Review.findOneAndUpdate(
    { listing: listingId, user: auth.id },
    { rating, comment },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // Recalculate aggregate rating.
  const stats = await Review.aggregate([
    { $match: { listing: new (require("mongoose").Types.ObjectId)(listingId) } },
    { $group: { _id: "$listing", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  if (stats[0]) {
    await Listing.findByIdAndUpdate(listingId, {
      ratingAvg: Math.round(stats[0].avg * 10) / 10,
      ratingCount: stats[0].count,
    });
  }

  return ok({ message: "Review submitted" }, 201);
});
