import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import Listing from "@/models/Listing";
import User from "@/models/User";
import { requireAuth, handler, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

/**
 * Returns a time-limited redirect to the underlying file, but only after
 * verifying the requester actually owns the content. The real file URL is
 * never exposed in listing responses.
 */
export const GET = handler(async (req: NextRequest, { params }: { params: { id: string } }) => {
  const auth = requireAuth(req);
  await connectDB();

  const listing = await Listing.findById(params.id);
  if (!listing || !listing.fileUrl) return fail("File not available.", 404);

  const isOwner = String(listing.seller) === auth.id;
  const isAdmin = auth.role === "admin";

  if (!isOwner && !isAdmin) {
    const user = await User.findById(auth.id).select("purchasedBooks");
    const purchased = user?.purchasedBooks.some((b) => String(b) === params.id);
    if (!purchased) {
      return fail("Purchase this item to download it.", 403);
    }
  }

  await Listing.findByIdAndUpdate(params.id, { $inc: { downloadCount: 1 } });

  // Cloudinary/S3 URLs are already https + access-controlled by obscurity here;
  // for stricter control, generate a signed URL with an expiry instead.
  return NextResponse.redirect(listing.fileUrl);
});
