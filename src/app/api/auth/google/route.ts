import { NextRequest } from "next/server";
import { OAuth2Client } from "google-auth-library";
import connectDB from "@/lib/db";
import User from "@/models/User";
import { signToken, AUTH_COOKIE } from "@/lib/auth";
import { handler, ok, fail } from "@/lib/api-helpers";

export const runtime = "nodejs";

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const client = new OAuth2Client(CLIENT_ID);

interface GoogleProfile {
  email: string;
  name?: string;
  picture?: string;
  sub?: string;
}

/** Verify a Google ID-token (One Tap credential, a JWT with 3 segments). */
async function fromIdToken(credential: string): Promise<GoogleProfile | null> {
  const ticket = await client.verifyIdToken({ idToken: credential, audience: CLIENT_ID });
  const p = ticket.getPayload();
  if (!p?.email) return null;
  return { email: p.email, name: p.name, picture: p.picture, sub: p.sub };
}

/** Verify a Google access token by confirming audience + fetching userinfo. */
async function fromAccessToken(accessToken: string): Promise<GoogleProfile | null> {
  const infoRes = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?access_token=${accessToken}`
  );
  if (!infoRes.ok) return null;
  const info = await infoRes.json();
  // Confirm the token was minted for our client.
  if (info.aud && CLIENT_ID && info.aud !== CLIENT_ID) return null;

  const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!userRes.ok) return null;
  const u = await userRes.json();
  if (!u.email) return null;
  return { email: u.email, name: u.name, picture: u.picture, sub: u.sub };
}

/**
 * Accepts either a Google ID-token credential (One Tap / GIS button) or an
 * implicit-flow access token, verifies it, then logs in or provisions a user.
 */
export const POST = handler(async (req: NextRequest) => {
  const { credential } = await req.json();
  if (!credential) return fail("Missing Google credential.", 400);

  const isJwt = credential.split(".").length === 3;
  const profile = isJwt ? await fromIdToken(credential) : await fromAccessToken(credential);

  if (!profile?.email) return fail("Could not verify Google account.", 401);

  await connectDB();
  const email = profile.email.toLowerCase();
  let user = await User.findOne({ email });

  if (!user) {
    const isAdmin = email === process.env.ADMIN_EMAIL?.toLowerCase();
    user = await User.create({
      name: profile.name || email.split("@")[0],
      email,
      googleId: profile.sub,
      avatar: profile.picture,
      role: isAdmin ? "admin" : "buyer",
    });
  } else if (!user.googleId) {
    user.googleId = profile.sub;
    if (!user.avatar) user.avatar = profile.picture;
    await user.save();
  }

  if (user.isBanned) return fail("This account has been suspended.", 403);

  const token = signToken({ id: user.id, email: user.email, role: user.role, name: user.name });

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
