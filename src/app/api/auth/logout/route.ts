import { AUTH_COOKIE } from "@/lib/auth";
import { handler, ok } from "@/lib/api-helpers";

export const runtime = "nodejs";

export const POST = handler(async () => {
  const res = ok({ message: "Logged out" });
  res.cookies.set(AUTH_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
});
