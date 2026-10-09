import connectDB from "@/lib/db";
import Listing from "@/models/Listing";
import { CATEGORIES } from "@/lib/constants";
import { handler, ok } from "@/lib/api-helpers";

export const runtime = "nodejs";

/** GET categories enriched with live listing counts. */
export const GET = handler(async () => {
  await connectDB();
  const counts = await Listing.aggregate([
    { $match: { status: "published" } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [c._id, c.count]));

  const categories = CATEGORIES.map((c) => ({
    ...c,
    count: countMap[c.slug] || 0,
  }));

  return ok({ categories });
});
