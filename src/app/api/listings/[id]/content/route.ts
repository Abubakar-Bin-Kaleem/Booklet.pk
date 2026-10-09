import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Listing from "@/models/Listing";
import User from "@/models/User";
import { requireAuth, handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

/**
 * Returns the readable file URL + metadata for the in-app reader. Access is
 * gated to purchasers, the seller, and admins.
 */
export const GET = handler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const auth = requireAuth(req);
  await connectDB();

  const listing = await Listing.findById(params.id).lean();
  if (!listing) return fail("Listing not found", 404);

  const isOwner = String(listing.seller) === auth.id;
  const isAdmin = auth.role === "admin";
  let owns = isOwner || isAdmin;

  if (!owns) {
    const user = await User.findById(auth.id).select("purchasedBooks");
    owns = !!user?.purchasedBooks.some((b) => String(b) === params.id);
  }

  if (!owns) return fail("Purchase this item to read it.", 403);

  return ok({
    title: listing.title,
    author: listing.author,
    type: listing.type,
    fileUrl: listing.fileUrl,
    fileFormat: listing.fileFormat,
    images: listing.images,
    pageCount: listing.pageCount,
  });
});
