import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { resetPasswordSchema } from "@/lib/validations";
import { hashToken } from "@/lib/auth";
import { handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

export const POST = handler(async (req: NextRequest) => {
  const body = await req.json();
  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.errors[0]?.message ?? "Invalid input", 422);

  await connectDB();
  const hashed = hashToken(parsed.data.token);
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  }).select("+resetPasswordToken +resetPasswordExpires");

  if (!user) return fail("Reset link is invalid or has expired.", 400);

  user.password = parsed.data.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return ok({ message: "Password updated. You can now sign in." });
});
