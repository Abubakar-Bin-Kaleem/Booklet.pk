"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { BookOpen, Download, Loader2, Package, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/providers/auth-provider";
import { formatPrice, formatDate } from "@/lib/utils";
import api from "@/lib/axios";
import type { Order } from "@/types";

function OrdersContent() {
  const { user, loading: authLoading, refresh } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login?redirect=/orders");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (params.get("success")) refresh();
    api
      .get("/orders")
      .then(({ data }) => setOrders(data.data.orders))
      .catch(() => {})
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading || authLoading) {
    return (
      <div className="container flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="container py-10">
      {params.get("success") && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800"
        >
          <CheckCircle2 className="h-5 w-5" />
          Payment successful — your purchases are now in your library.
        </motion.div>
      )}

      <h1 className="font-serif text-3xl font-bold text-foreground">My Library &amp; Orders</h1>
      <p className="mt-1 text-muted-foreground">Read, re-download and review everything you own.</p>

      {orders.length === 0 ? (
        <div className="mt-12 flex flex-col items-center text-center">
          <span className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-secondary">
            <Package className="h-9 w-9 text-muted-foreground" />
          </span>
          <p className="text-lg font-medium text-foreground">No orders yet</p>
          <p className="mt-1 text-muted-foreground">Your purchased books will appear here.</p>
          <Button asChild className="mt-6" variant="accent">
            <Link href="/explore">Explore Library</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 space-y-5">
          {orders.map((order) => (
            <div key={order._id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div>
                  <span className="font-mono text-sm font-medium text-foreground">
                    {order.orderNumber}
                  </span>
                  <span className="ml-3 text-sm text-muted-foreground">
                    {formatDate(order.createdAt)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={order.status === "paid" ? "success" : "warning"}>
                    {order.status}
                  </Badge>
                  <span className="font-semibold text-primary">{formatPrice(order.total)}</span>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {order.items.map((item) => (
                  <div key={item.listing} className="flex gap-3 rounded-xl bg-secondary/50 p-3">
                    <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                      {item.coverImage && (
                        <Image src={item.coverImage} alt={item.title} fill className="object-cover" sizes="56px" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col">
                      <p className="line-clamp-1 text-sm font-medium text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{formatPrice(item.price)}</p>
                      {order.status === "paid" && (
                        <div className="mt-auto flex gap-2">
                          <Button asChild size="sm" variant="accent" className="h-8">
                            <Link href={`/reader/${item.listing}`}>
                              <BookOpen className="h-3.5 w-3.5" /> Read
                            </Link>
                          </Button>
                          <Button asChild size="sm" variant="outline" className="h-8">
                            <a href={`/api/listings/${item.listing}/download`}>
                              <Download className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="container py-20 text-center">Loading…</div>}>
      <OrdersContent />
    </Suspense>
  );
}
