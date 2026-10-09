"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/providers/cart-provider";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { items, total, remove, count } = useCart();

  if (count === 0) {
    return (
      <div className="container flex min-h-[60vh] flex-col items-center justify-center text-center">
        <span className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-secondary">
          <ShoppingBag className="h-9 w-9 text-muted-foreground" />
        </span>
        <h1 className="font-serif text-2xl font-bold text-foreground">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Discover your next favourite read.</p>
        <Button asChild className="mt-6" variant="accent">
          <Link href="/explore">Explore Library</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <h1 className="font-serif text-3xl font-bold text-foreground">Your Cart</h1>
      <p className="mt-1 text-muted-foreground">{count} {count === 1 ? "item" : "items"}</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          {items.map((item, i) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex gap-4 rounded-2xl border border-border bg-card p-4"
            >
              <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                <Image src={item.coverImage} alt={item.title} fill className="object-cover" sizes="80px" />
              </div>
              <div className="flex flex-1 flex-col">
                <Link href={`/book/${item._id}`} className="font-semibold text-foreground hover:text-accent">
                  {item.title}
                </Link>
                <p className="text-sm text-muted-foreground">by {item.author}</p>
                <div className="mt-auto flex items-center justify-between">
                  <span className="font-serif text-lg font-bold text-primary">
                    {item.price === 0 ? "Free" : formatPrice(item.price)}
                  </span>
                  <button
                    onClick={() => remove(item._id)}
                    className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" /> Remove
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="h-fit rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-24">
          <h2 className="font-semibold text-foreground">Order Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal ({count})</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Platform fee</span>
              <span>Free</span>
            </div>
          </div>
          <div className="mt-4 flex justify-between border-t border-border pt-4">
            <span className="font-semibold text-foreground">Total</span>
            <span className="font-serif text-xl font-bold text-primary">{formatPrice(total)}</span>
          </div>
          <Button asChild size="lg" variant="accent" className="mt-5 w-full">
            <Link href="/checkout">
              Checkout <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="ghost" className="mt-2 w-full">
            <Link href="/explore">Continue shopping</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
