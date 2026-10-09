import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE } from "@/lib/cookies";

/**
 * Edge middleware:
 *  - adds hardening security headers (XSS, clickjacking, MIME sniffing…)
 *  - applies a lightweight in-memory rate limit to API routes
 *  - guards authenticated pages by redirecting unauthenticated users to /login
 *
 * Note: deep role checks happen server-side in each API route. This is a fast
 * first line of defence, not a replacement for them.
 */

const WINDOW_MS = 60_000;
const MAX_REQUESTS = 120;
const hits = new Map<string, { count: number; reset: number }>();

const PROTECTED_PAGES = [
  "/dashboard",
  "/profile",
  "/orders",
  "/wishlist",
  "/seller",
  "/admin",
  "/checkout",
  "/reader",
];

function rateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.reset) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return true;
  }
  entry.count += 1;
  return entry.count <= MAX_REQUESTS;
}

function securityHeaders(res: NextResponse) {
  res.headers.set("X-Frame-Options", "SAMEORIGIN");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("X-XSS-Protection", "1; mode=block");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return res;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  // Rate limit API (skip Stripe webhook so we never drop payment events).
  if (pathname.startsWith("/api") && !pathname.startsWith("/api/payments/webhook")) {
    if (!rateLimit(ip)) {
      return new NextResponse(
        JSON.stringify({ success: false, message: "Too many requests. Please slow down." }),
        { status: 429, headers: { "Content-Type": "application/json" } }
      );
    }
  }

  // Guard protected pages.
  const isProtected = PROTECTED_PAGES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  if (isProtected && !req.cookies.get(AUTH_COOKIE)) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return securityHeaders(NextResponse.redirect(url));
  }

  return securityHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.svg|og.png|robots.txt|sitemap.xml).*)"],
};
