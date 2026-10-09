import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Listing from "@/models/Listing";
import { requireRole, handler, ok } from "@/lib/api-helpers";

export const runtime = "nodejs";

/** Seller analytics: their listings + aggregate sales/views/revenue. */
export const GET = handler(async (req: NextRequest) => {
  const auth = requireRole(req, "seller", "admin");
  await connectDB();

  const listings = await Listing.find({ seller: auth.id }).sort({ createdAt: -1 }).lean();

  const totals = listings.reduce(
    (acc, l) => {
      acc.sales += l.salesCount || 0;
      acc.views += l.views || 0;
      acc.downloads += l.downloadCount || 0;
      acc.revenue += (l.salesCount || 0) * (l.price || 0);
      return acc;
    },
    { sales: 0, views: 0, downloads: 0, revenue: 0 }
  );

  return ok({ listings, totals, count: listings.length });
});
