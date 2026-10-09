import { NextRequest, NextResponse } from "next/server";
import { stripe, isStripeConfigured } from "@/lib/stripe";
import { fulfillOrder } from "@/lib/fulfill";
import Payment from "@/models/Payment";
import connectDB from "@/lib/db";

export const runtime = "nodejs";

/** Stripe webhook — verifies signature then fulfils paid orders. */
export async function POST(req: NextRequest) {
  if (!isStripeConfigured) {
    return NextResponse.json({ received: true, note: "stripe disabled" });
  }

  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const rawBody = await req.text();

  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig!, secret!);
  } catch (err) {
    console.error("Webhook signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as any;
    const orderId = session.metadata?.orderId || session.client_reference_id;
    if (orderId) {
      await connectDB();
      await fulfillOrder(orderId, session.payment_intent || session.id);
      await Payment.findOneAndUpdate(
        { order: orderId },
        { status: "succeeded", providerRef: session.payment_intent }
      );
    }
  }

  return NextResponse.json({ received: true });
}
