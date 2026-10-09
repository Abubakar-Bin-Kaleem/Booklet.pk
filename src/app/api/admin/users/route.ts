import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireRole, handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

/** GET all users (admin). */
export const GET = handler(async (req: NextRequest) => {
  requireRole(req, "admin");
  await connectDB();
  const users = await User.find().sort({ createdAt: -1 }).limit(200).lean();
  return ok({
    users: users.map((u) => ({
      id: String(u._id),
      name: u.name,
      email: u.email,
      role: u.role,
      avatar: u.avatar,
      isBanned: u.isBanned,
      isVerifiedSeller: u.isVerifiedSeller,
      createdAt: u.createdAt,
    })),
  });
});

/** PATCH a user: ban/unban, change role, verify seller (admin). */
export const PATCH = handler(async (req: NextRequest) => {
  requireRole(req, "admin");
  const { userId, isBanned, role, isVerifiedSeller } = await req.json();
  if (!userId) return fail("Missing user id", 400);

  await connectDB();
  const update: Record<string, unknown> = {};
  if (typeof isBanned === "boolean") update.isBanned = isBanned;
  if (typeof isVerifiedSeller === "boolean") update.isVerifiedSeller = isVerifiedSeller;
  if (role && ["buyer", "seller", "admin"].includes(role)) update.role = role;

  const user = await User.findByIdAndUpdate(userId, update, { new: true }).lean();
  if (!user) return fail("User not found", 404);

  return ok({ message: "User updated" });
});
