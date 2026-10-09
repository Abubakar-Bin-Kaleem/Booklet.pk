import Stripe from "stripe";

const key = process.env.STRIPE_SECRET_KEY;

export const isStripeConfigured = Boolean(key && key.startsWith("sk_"));

/**
 * Lazily-constructed Stripe client. When no real key is configured (local dev),
 * the app falls back to a mock checkout flow so the marketplace still works.
 */
export const stripe = key
  ? new Stripe(key, { apiVersion: "2025-02-24.acacia" as Stripe.LatestApiVersion })
  : (null as unknown as Stripe);

export default stripe;
