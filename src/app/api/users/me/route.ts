import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireAuth, handler, ok, fail } from "@/lib/api-helpers";
import { signToken, AUTH_COOKIE } from "@/lib/auth";

export const runtime = "nodejs";

/** PATCH the current user's profile (name, bio, avatar) and/or password. */
export const PATCH = handler(async (req: NextRequest) => {
  const auth = requireAuth(req);
  await connectDB();
  const body = await req.json();

  const user = await User.findById(auth.id).select("+password");
  if (!user) return fail("User not found", 404);

  if (typeof body.name === "string" && body.name.trim()) user.name = body.name.trim();
  if (typeof body.bio === "string") user.bio = body.bio;
  if (typeof body.avatar === "string") user.avatar = body.avatar;

  // Optional password change.
  if (body.newPassword) {
    if (user.password) {
      const valid = await user.comparePassword(body.currentPassword || "");
      if (!valid) return fail("Current password is incorrect.", 400);
    }
    if (String(body.newPassword).length < 8) {
      return fail("New password must be at least 8 characters.", 422);
    }
    user.password = body.newPassword;
  }

  // Buyers may upgrade themselves to sellers.
  if (body.becomeSeller && user.role === "buyer") {
    user.role = "seller";
  }

  await user.save();

  const res = ok({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
    },
  });

  // Re-issue the token so the role claim stays in sync (e.g. after upgrade).
  const token = signToken({ id: user.id, email: user.email, role: user.role, name: user.name });
  res.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
});
