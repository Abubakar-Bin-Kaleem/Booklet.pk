import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Listing from "@/models/Listing";
import User from "@/models/User";
import { listingSchema } from "@/lib/validations";
import { requireRole, handler, ok, fail } from "@/lib/api-helpers";
import { slugify } from "@/lib/utils";
import { nanoid } from "nanoid";

export const runtime = "nodejs";

/** GET /api/listings — public, filterable, paginated catalogue. */
export const GET = handler(async (req: NextRequest) => {
  await connectDB();
  const sp = req.nextUrl.searchParams;

  const query: Record<string, unknown> = { status: "published" };
  if (sp.get("type")) query.type = sp.get("type");
  if (sp.get("category")) query.category = sp.get("category");
  if (sp.get("seller")) query.seller = sp.get("seller");
  if (sp.get("featured") === "true") query.isFeatured = true;
  if (sp.get("trending") === "true") query.isTrending = true;

  const search = sp.get("q");
  if (search) query.$text = { $search: search };

  const minPrice = sp.get("minPrice");
  const maxPrice = sp.get("maxPrice");
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) (query.price as any).$gte = Number(minPrice);
    if (maxPrice) (query.price as any).$lte = Number(maxPrice);
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    "price-low": { price: 1 },
    "price-high": { price: -1 },
    popular: { salesCount: -1, views: -1 },
    rating: { ratingAvg: -1 },
  };
  const sort = sortMap[sp.get("sort") || "newest"] || sortMap.newest;

  const page = Math.max(1, Number(sp.get("page")) || 1);
  const limit = Math.min(48, Number(sp.get("limit")) || 12);

  const [items, total] = await Promise.all([
    Listing.find(query)
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("seller", "name avatar isVerifiedSeller")
      .lean(),
    Listing.countDocuments(query),
  ]);

  return ok({
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

/** POST /api/listings — sellers & admins create a listing. */
export const POST = handler(async (req: NextRequest) => {
  const auth = requireRole(req, "seller", "admin");
  const body = await req.json();
  const parsed = listingSchema.safeParse(body);
  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Invalid listing data", 422);
  }

  await connectDB();
  const data = parsed.data;
  const listing = await Listing.create({
    ...data,
    slug: `${slugify(data.title)}-${nanoid(6)}`,
    seller: auth.id,
    status: "published",
  });

  await User.findByIdAndUpdate(auth.id, {
    $addToSet: { uploadedListings: listing._id },
  });

  return ok({ listing }, 201);
});
