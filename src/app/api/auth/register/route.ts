import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { registerSchema } from "@/lib/validations";
import { signToken, AUTH_COOKIE } from "@/lib/auth";
import { handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

export const POST = handler(async (req: NextRequest) => {
  const body = await req.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Invalid input", 422);
  }

  await connectDB();
  const { name, email, password, role } = parsed.data;

  const existing = await User.findOne({ email });
  if (existing) return fail("An account with this email already exists.", 409);

  const isAdmin = email.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase();

  const user = await User.create({
    name,
    email,
    password,
    role: isAdmin ? "admin" : role || "buyer",
    avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=b4824a&color=fff`,
  });

  const token = signToken({
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });

  const res = ok(
    {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
      },
    },
    201
  );
  res.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
});
