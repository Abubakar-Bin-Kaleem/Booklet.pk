import "server-only";
import connectDB from "./db";
import Listing from "@/models/Listing";
import { SAMPLE_LISTINGS } from "./sample-data";
import type { Listing as ListingType } from "@/types";

/** Serialise a lean mongoose doc into a plain client-safe object. */
function serialize(doc: any): ListingType {
  return JSON.parse(JSON.stringify(doc));
}

interface FetchOpts {
  type?: string;
  category?: string;
  featured?: boolean;
  trending?: boolean;
  limit?: number;
}

/**
 * Server-side catalogue fetch with a graceful fallback to demo data when the
 * DB is empty or unreachable (so the storefront always renders).
 */
export async function getListings(opts: FetchOpts = {}): Promise<ListingType[]> {
  try {
    await connectDB();
    const query: Record<string, unknown> = { status: "published" };
    if (opts.type) query.type = opts.type;
    if (opts.category) query.category = opts.category;
    if (opts.featured) query.isFeatured = true;
    if (opts.trending) query.isTrending = true;

    const docs = await Listing.find(query)
      .sort({ createdAt: -1 })
      .limit(opts.limit ?? 10)
      .populate("seller", "name avatar isVerifiedSeller")
      .lean();

    if (!docs.length) return fallback(opts);
    return docs.map(serialize);
  } catch (err) {
    console.error("getListings fallback:", err);
    return fallback(opts);
  }
}

function fallback(opts: FetchOpts): ListingType[] {
  let items = SAMPLE_LISTINGS;
  if (opts.type) items = items.filter((l) => l.type === opts.type);
  if (opts.category) items = items.filter((l) => l.category === opts.category);
  if (opts.featured) items = items.filter((l) => l.isFeatured);
  if (opts.trending) items = items.filter((l) => l.isTrending);
  return items.slice(0, opts.limit ?? 10);
}
