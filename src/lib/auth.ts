import jwt from "jsonwebtoken";
import crypto from "crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { AUTH_COOKIE } from "./cookies";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const DOWNLOAD_SECRET = process.env.DOWNLOAD_URL_SECRET || "dev-download-secret";

export { AUTH_COOKIE };

export type Role = "buyer" | "seller" | "admin";

export interface JWTPayload {
  id: string;
  email: string;
  role: Role;
  name?: string;
}

export function signToken(payload: JWTPayload): string {
  const options: jwt.SignOptions = { expiresIn: JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] };
  return jwt.sign(payload, JWT_SECRET, options);
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

/** Read & verify the auth token from a request (cookie or Authorization header). */
export function getTokenPayload(req: NextRequest): JWTPayload | null {
  const headerToken = req.headers.get("authorization")?.replace("Bearer ", "");
  const cookieToken = req.cookies.get(AUTH_COOKIE)?.value;
  const token = headerToken || cookieToken;
  if (!token) return null;
  return verifyToken(token);
}

/** Server-component helper (uses next/headers cookies). */
export function getServerSession(): JWTPayload | null {
  const token = cookies().get(AUTH_COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token);
}

/** Generate a tamper-proof, time-limited token for a protected download. */
export function createDownloadToken(listingId: string, userId: string, ttlMs = 1000 * 60 * 10) {
  const expires = Date.now() + ttlMs;
  const data = `${listingId}.${userId}.${expires}`;
  const sig = crypto.createHmac("sha256", DOWNLOAD_SECRET).update(data).digest("hex");
  return `${expires}.${sig}`;
}

export function verifyDownloadToken(token: string, listingId: string, userId: string): boolean {
  const [expires, sig] = token.split(".");
  if (!expires || !sig) return false;
  if (Number(expires) < Date.now()) return false;
  const data = `${listingId}.${userId}.${expires}`;
  const expected = crypto.createHmac("sha256", DOWNLOAD_SECRET).update(data).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

/** Hash arbitrary tokens (e.g. password-reset) before persisting. */
export function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
