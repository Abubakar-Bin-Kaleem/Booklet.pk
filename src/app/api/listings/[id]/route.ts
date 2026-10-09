import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Listing from "@/models/Listing";
import Review from "@/models/Review";
import { requireAuth, handler, ok, fail } from "@/lib/api-helpers";
import { listingSchema } from "@/lib/validations";
import { destroyAsset } from "@/lib/cloudinary";
import mongoose from "mongoose";

export const runtime = "nodejs";

function isValidId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

/** GET a single listing (increments views) + its reviews. */
export const GET = handler(async (_req: NextRequest, { params }: { params: { id: string } }) => {
  if (!isValidId(params.id)) return fail("Invalid listing id", 400);
  await connectDB();

  const listing = await Listing.findByIdAndUpdate(
    params.id,
    { $inc: { views: 1 } },
    { new: true }
  )
    .populate("seller", "name avatar isVerifiedSeller bio")
    .lean();

  if (!listing) return fail("Listing not found", 404);

  const reviews = await Review.find({ listing: params.id })
    .populate("user", "name avatar")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return ok({ listing, reviews });
});

/** PUT — only the owning seller or an admin may edit. */
export const PUT = handler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const auth = requireAuth(req);
  if (!isValidId(params.id)) return fail("Invalid listing id", 400);
  await connectDB();

  const listing = await Listing.findById(params.id);
  if (!listing) return fail("Listing not found", 404);

  const isOwner = String(listing.seller) === auth.id;
  if (!isOwner && auth.role !== "admin") {
    return fail("You can only edit your own listings.", 403);
  }

  const body = await req.json();
  const parsed = listingSchema.partial().safeParse(body);
  if (!parsed.success) return fail("Invalid listing data", 422);

  Object.assign(listing, parsed.data);
  await listing.save();

  return ok({ listing });
});

/** DELETE — only the owning seller or an admin may delete. */
export const DELETE = handler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const auth = requireAuth(req);
  if (!isValidId(params.id)) return fail("Invalid listing id", 400);
  await connectDB();

  const listing = await Listing.findById(params.id);
  if (!listing) return fail("Listing not found", 404);

  const isOwner = String(listing.seller) === auth.id;
  if (!isOwner && auth.role !== "admin") {
    return fail("You can only delete your own listings.", 403);
  }

  if (listing.coverPublicId) await destroyAsset(listing.coverPublicId, "image");
  if (listing.filePublicId) await destroyAsset(listing.filePublicId, "file");

  await listing.deleteOne();
  return ok({ message: "Listing deleted" });
});
