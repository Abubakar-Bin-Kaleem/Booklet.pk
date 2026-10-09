import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Listing from "@/models/Listing";
import { requireRole, handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

/** GET all listings regardless of status (admin moderation). */
export const GET = handler(async (req: NextRequest) => {
  requireRole(req, "admin");
  await connectDB();
  const listings = await Listing.find()
    .sort({ createdAt: -1 })
    .limit(300)
    .populate("seller", "name email")
    .lean();
  return ok({ listings });
});

/** PATCH a listing: feature, set trending, change moderation status (admin). */
export const PATCH = handler(async (req: NextRequest) => {
  requireRole(req, "admin");
  const { listingId, isFeatured, isTrending, status } = await req.json();
  if (!listingId) return fail("Missing listing id", 400);

  await connectDB();
  const update: Record<string, unknown> = {};
  if (typeof isFeatured === "boolean") update.isFeatured = isFeatured;
  if (typeof isTrending === "boolean") update.isTrending = isTrending;
  if (status && ["draft", "pending", "published", "rejected"].includes(status)) {
    update.status = status;
  }

  const listing = await Listing.findByIdAndUpdate(listingId, update, { new: true }).lean();
  if (!listing) return fail("Listing not found", 404);
  return ok({ message: "Listing updated", listing });
});
