import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { loginSchema } from "@/lib/validations";
import { signToken, AUTH_COOKIE } from "@/lib/auth";
import { handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

export const POST = handler(async (req: NextRequest) => {
  const body = await req.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Invalid input", 422);
  }

  await connectDB();
  const { email, password } = parsed.data;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !user.password) {
    return fail("Invalid email or password.", 401);
  }
  if (user.isBanned) return fail("This account has been suspended.", 403);

  const valid = await user.comparePassword(password);
  if (!valid) return fail("Invalid email or password.", 401);

  const token = signToken({
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });

  const res = ok({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
  });
  res.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
});
