import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { getTokenPayload } from "@/lib/auth";
import { handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

export const GET = handler(async (req: NextRequest) => {
  const payload = getTokenPayload(req);
  if (!payload) return fail("Not authenticated", 401);

  await connectDB();
  const user = await User.findById(payload.id)
    .select("-resetPasswordToken -resetPasswordExpires")
    .lean();
  if (!user) return fail("User not found", 404);

  return ok({
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      isVerifiedSeller: user.isVerifiedSeller,
      wishlist: (user.wishlist || []).map(String),
      purchasedBooks: (user.purchasedBooks || []).map(String),
      createdAt: user.createdAt,
    },
  });
});
