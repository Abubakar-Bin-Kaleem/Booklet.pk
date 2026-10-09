import { NextRequest } from "next/server";
import connectDB from "@/lib/db";
import Listing from "@/models/Listing";
import Order from "@/models/Order";
import Payment from "@/models/Payment";
import { requireAuth, handler, ok, fail } from "@/lib/api-helpers";
import { stripe, isStripeConfigured } from "@/lib/stripe";
import { nanoid } from "nanoid";

export const runtime = "nodejs";

/**
 * Creates an order from a list of listing ids, then either starts a Stripe
 * Checkout session (if configured) or returns a mock order to be confirmed
 * via /api/payments/verify (useful for local dev & EasyPaisa/JazzCash flows).
 */
export const POST = handler(async (req: NextRequest) => {
  const auth = requireAuth(req);
  const { listingIds, method } = await req.json();

  if (!Array.isArray(listingIds) || listingIds.length === 0) {
    return fail("Your cart is empty.", 400);
  }

  await connectDB();
  const listings = await Listing.find({ _id: { $in: listingIds }, status: "published" });
  if (listings.length === 0) return fail("No valid items to purchase.", 400);

  const items = listings.map((l) => ({
    listing: l._id,
    title: l.title,
    price: l.price,
    coverImage: l.coverImage,
  }));
  const subtotal = items.reduce((sum, i) => sum + i.price, 0);

  const order = await Order.create({
    orderNumber: `BKT-${Date.now().toString(36).toUpperCase()}-${nanoid(4).toUpperCase()}`,
    user: auth.id,
    items,
    subtotal,
    total: subtotal,
    currency: "PKR",
    status: "pending",
    paymentMethod: isStripeConfigured && method !== "mock" ? "stripe" : method || "mock",
  });

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  // --- Stripe path ---
  if (isStripeConfigured && method !== "mock") {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: listings.map((l) => ({
        quantity: 1,
        price_data: {
          currency: "pkr",
          unit_amount: Math.round(l.price * 100),
          product_data: {
            name: l.title,
            images: l.coverImage ? [l.coverImage] : [],
          },
        },
      })),
      success_url: `${siteUrl}/orders?success=1&order=${order._id}`,
      cancel_url: `${siteUrl}/cart?canceled=1`,
      client_reference_id: String(order._id),
      metadata: { orderId: String(order._id), userId: auth.id },
    });

    await Payment.create({
      order: order._id,
      user: auth.id,
      amount: subtotal,
      provider: "stripe",
      providerRef: session.id,
      status: "initiated",
    });

    return ok({ provider: "stripe", url: session.url, orderId: order._id });
  }

  // --- Mock / local gateway path ---
  await Payment.create({
    order: order._id,
    user: auth.id,
    amount: subtotal,
    provider: "mock",
    status: "initiated",
  });

  return ok({ provider: "mock", orderId: order._id });
});
