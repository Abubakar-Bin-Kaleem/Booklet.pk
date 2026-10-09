"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, Lock, CreditCard, Wallet, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCart } from "@/components/providers/cart-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { formatPrice } from "@/lib/utils";
import api from "@/lib/axios";
import { toast } from "sonner";

const METHODS = [
  { id: "stripe", label: "Card (Stripe)", icon: CreditCard, desc: "Visa, Mastercard, Amex" },
  { id: "jazzcash", label: "JazzCash", icon: Smartphone, desc: "Mobile wallet" },
  { id: "easypaisa", label: "EasyPaisa", icon: Wallet, desc: "Mobile wallet" },
];

export default function CheckoutPage() {
  const { items, total, count, clear } = useCart();
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [method, setMethod] = useState("stripe");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login?redirect=/checkout");
  }, [authLoading, user, router]);

  if (count === 0) {
    return (
      <div className="container py-24 text-center">
        <h1 className="font-serif text-2xl font-bold">Nothing to checkout</h1>
        <Button asChild className="mt-6" variant="accent">
          <Link href="/explore">Explore Library</Link>
        </Button>
      </div>
    );
  }

  const pay = async () => {
    setProcessing(true);
    try {
      const listingIds = items.map((i) => i._id);
      const { data } = await api.post("/payments/checkout", { listingIds, method });

      if (data.data.provider === "stripe" && data.data.url) {
        window.location.href = data.data.url; // Hosted Stripe Checkout
        return;
      }

      // Mock / local wallet flow — confirm immediately for demo.
      await api.post("/payments/verify", { orderId: data.data.orderId });
      clear();
      toast.success("Payment successful! Your library is ready.");
      router.push(`/orders?success=1&order=${data.data.orderId}`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="container py-10">
      <h1 className="font-serif text-3xl font-bold text-foreground">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-semibold text-foreground">Payment method</h2>
            <div className="mt-4 space-y-3">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMethod(m.id)}
                  className={cn(
                    "flex w-full items-center gap-4 rounded-xl border-2 p-4 text-left transition-all",
                    method === m.id ? "border-accent bg-accent/5" : "border-border hover:border-accent/40"
                  )}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <m.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="font-medium text-foreground">{m.label}</div>
                    <div className="text-sm text-muted-foreground">{m.desc}</div>
                  </div>
                  <span
                    className={cn(
                      "ml-auto h-5 w-5 rounded-full border-2",
                      method === m.id ? "border-accent bg-accent" : "border-border"
                    )}
                  />
                </button>
              ))}
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <Lock className="h-3.5 w-3.5" /> Payments are encrypted and securely processed.
            </p>
          </div>
        </motion.div>

        <div className="h-fit rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-24">
          <h2 className="font-semibold text-foreground">Your order</h2>
          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto">
            {items.map((item) => (
              <div key={item._id} className="flex gap-3">
                <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                  <Image src={item.coverImage} alt={item.title} fill className="object-cover" sizes="48px" />
                </div>
                <div className="flex-1">
                  <p className="line-clamp-1 text-sm font-medium text-foreground">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{formatPrice(item.price)}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-between border-t border-border pt-4">
            <span className="font-semibold text-foreground">Total</span>
            <span className="font-serif text-xl font-bold text-primary">{formatPrice(total)}</span>
          </div>
          <Button size="lg" variant="accent" className="mt-5 w-full" onClick={pay} disabled={processing}>
            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            Pay {formatPrice(total)}
          </Button>
        </div>
      </div>
    </div>
  );
}
