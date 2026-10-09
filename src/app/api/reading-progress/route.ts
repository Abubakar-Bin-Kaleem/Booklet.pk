import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import ReadingProgress from "@/models/ReadingProgress";
import User from "@/models/User";
import { requireAuth, handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

/** GET continue-reading list, or a single listing's progress via ?listing=. */
export const GET = handler(async (req: NextRequest) => {
  const auth = requireAuth(req);
  await connectDB();
  const listing = req.nextUrl.searchParams.get("listing");

  if (listing) {
    const progress = await ReadingProgress.findOne({ user: auth.id, listing }).lean();
    return ok({ progress });
  }

  const list = await ReadingProgress.find({ user: auth.id })
    .sort({ lastReadAt: -1 })
    .limit(12)
    .populate("listing", "title author coverImage type slug")
    .lean();
  return ok({ progress: list });
});

/** POST upserts reading progress + bookmarks. */
export const POST = handler(async (req: NextRequest) => {
  const auth = requireAuth(req);
  const { listingId, currentPage, totalPages, bookmarks } = await req.json();
  if (!listingId) return fail("Missing listing id", 400);

  await connectDB();
  const percent =
    totalPages && totalPages > 0 ? Math.min(100, Math.round((currentPage / totalPages) * 100)) : 0;

  const progress = await ReadingProgress.findOneAndUpdate(
    { user: auth.id, listing: listingId },
    {
      currentPage: currentPage || 1,
      totalPages: totalPages || 0,
      percent,
      ...(bookmarks ? { bookmarks } : {}),
      lastReadAt: new Date(),
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await User.findByIdAndUpdate(auth.id, {
    $pull: { readingHistory: { listing: listingId } },
  });
  await User.findByIdAndUpdate(auth.id, {
    $push: { readingHistory: { $each: [{ listing: listingId, lastReadAt: new Date() }], $position: 0, $slice: 30 } },
  });

  return ok({ progress });
});
