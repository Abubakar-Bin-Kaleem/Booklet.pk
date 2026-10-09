import { NextRequest } from "next/server";
import crypto from "crypto";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { forgotPasswordSchema } from "@/lib/validations";
import { hashToken } from "@/lib/auth";
import { handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

/**
 * Issues a password-reset token. In production you would email the link; here
 * we return it in dev so the flow is testable end-to-end.
 */
export const POST = handler(async (req: NextRequest) => {
  const body = await req.json();
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) return fail("Enter a valid email", 422);

  await connectDB();
  const user = await User.findOne({ email: parsed.data.email });

  // Always return success to avoid leaking which emails are registered.
  if (!user) {
    return ok({ message: "If that account exists, a reset link has been sent." });
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  user.resetPasswordToken = hashToken(rawToken);
  user.resetPasswordExpires = new Date(Date.now() + 1000 * 60 * 30);
  await user.save();

  const resetUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/reset-password?token=${rawToken}`;
  // TODO: send `resetUrl` via email provider (SES, Resend, etc.)
  console.log("[forgot-password] reset url:", resetUrl);

  return ok({
    message: "If that account exists, a reset link has been sent.",
    ...(process.env.NODE_ENV !== "production" ? { devResetUrl: resetUrl } : {}),
  });
});
