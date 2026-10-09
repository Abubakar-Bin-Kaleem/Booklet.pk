import { NextRequest, NextResponse } from "next/server";
import { getTokenPayload, JWTPayload, Role } from "./auth";

export function ok<T>(data: T, init?: number | ResponseInit) {
  return NextResponse.json(
    { success: true, data },
    typeof init === "number" ? { status: init } : init
  );
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ success: false, message, ...extra }, { status });
}

/** Require an authenticated user; returns payload or throws a Response. */
export function requireAuth(req: NextRequest): JWTPayload {
  const payload = getTokenPayload(req);
  if (!payload) {
    throw fail("Authentication required.", 401);
  }
  return payload;
}

/** Require one of the supplied roles. */
export function requireRole(req: NextRequest, ...roles: Role[]): JWTPayload {
  const payload = requireAuth(req);
  if (!roles.includes(payload.role)) {
    throw fail("You do not have permission to perform this action.", 403);
  }
  return payload;
}

/** Wrap a route handler with consistent error handling. */
export function handler(
  fn: (req: NextRequest, ctx: any) => Promise<NextResponse>
) {
  return async (req: NextRequest, ctx: any) => {
    try {
      return await fn(req, ctx);
    } catch (err) {
      if (err instanceof NextResponse || err instanceof Response) return err as NextResponse;
      console.error("[API ERROR]", err);
      const message = err instanceof Error ? err.message : "Internal server error";
      return fail(message, 500);
    }
  };
}
