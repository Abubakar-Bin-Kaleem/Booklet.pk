import { NextRequest } from "next/server";
import { z } from "zod";
import { handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

const schema = z.object({ email: z.string().email() });

/** Newsletter signup. Wire to your ESP (Mailchimp/Resend) where indicated. */
export const POST = handler(async (req: NextRequest) => {
  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return fail("Enter a valid email", 422);

  // TODO: persist to a Subscriber collection or push to your email provider.
  console.log("[newsletter] new subscriber:", parsed.data.email);

  return ok({ message: "You're subscribed! Watch your inbox for fresh reads." });
});
