"use client";

import { useGoogleLogin } from "@react-oauth/google";
import { useRouter } from "next/navigation";
import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";

/**
 * Google Sign-In button. Uses the implicit/code flow to obtain an access token,
 * fetches the userinfo id token via the standard credential exchange, then posts
 * to our backend. We rely on `@react-oauth/google` with the configured client id.
 */
export function GoogleButton({ redirectTo = "/dashboard" }: { redirectTo?: string }) {
  const { refresh } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const login = useGoogleLogin({
    flow: "implicit",
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      try {
        // Fetch the OpenID profile, then exchange via our backend.
        const profile = await axios.get(
          "https://www.googleapis.com/oauth2/v3/userinfo",
          { headers: { Authorization: `Bearer ${tokenResponse.access_token}` } }
        );
        await axios.post("/api/auth/google", {
          credential: tokenResponse.access_token,
          profile: profile.data,
        });
        await refresh();
        toast.success("Signed in with Google");
        router.push(redirectTo);
        router.refresh();
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Google sign-in failed");
      } finally {
        setLoading(false);
      }
    },
    onError: () => toast.error("Google sign-in was cancelled"),
  });

  return (
    <button
      type="button"
      onClick={() => login()}
      disabled={loading}
      className="flex h-11 w-full items-center justify-center gap-3 rounded-full border border-border bg-white text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-secondary disabled:opacity-60"
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
      </svg>
      {loading ? "Connecting…" : "Continue with Google"}
    </button>
  );
}
