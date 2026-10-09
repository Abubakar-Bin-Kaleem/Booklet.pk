"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  BookOpen,
  Heart,
  Package,
  Store,
  ShieldCheck,
  Loader2,
  ArrowRight,
  Library,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/auth-provider";
import api from "@/lib/axios";

interface Progress {
  _id: string;
  percent: number;
  currentPage: number;
  listing: { _id: string; title: string; author: string; coverImage: string };
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [progress, setProgress] = useState<Progress[]>([]);
  const [stats, setStats] = useState({ orders: 0, owned: 0 });

  useEffect(() => {
    if (!authLoading && !user) router.push("/login?redirect=/dashboard");
  }, [authLoading, user, router]);

  useEffect(() => {
    api.get("/reading-progress").then(({ data }) => setProgress(data.data.progress)).catch(() => {});
    api
      .get("/orders")
      .then(({ data }) => {
        const owned = new Set<string>();
        data.data.orders.forEach((o: any) =>
          o.status === "paid" && o.items.forEach((i: any) => owned.add(i.listing))
        );
        setStats({ orders: data.data.orders.length, owned: owned.size });
      })
      .catch(() => {});
  }, []);

  if (authLoading || !user) {
    return (
      <div className="container flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-accent" />
      </div>
    );
  }

  const tiles = [
    { label: "Books owned", value: stats.owned, icon: Library, href: "/orders" },
    { label: "Orders", value: stats.orders, icon: Package, href: "/orders" },
    { label: "Reading now", value: progress.length, icon: BookOpen, href: "#continue" },
  ];

  return (
    <div className="container py-10">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-serif text-3xl font-bold text-foreground">
          Welcome back, {user.name.split(" ")[0]} 👋
        </h1>
        <p className="mt-1 text-muted-foreground">Pick up where you left off.</p>
      </motion.div>

      {/* Stat tiles */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {tiles.map((t) => (
          <Link
            key={t.label}
            href={t.href}
            className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <t.icon className="h-6 w-6" />
            </span>
            <div>
              <div className="font-serif text-2xl font-bold text-foreground">{t.value}</div>
              <div className="text-sm text-muted-foreground">{t.label}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Continue reading */}
      <section id="continue" className="mt-12">
        <h2 className="font-serif text-2xl font-bold text-foreground">Continue Reading</h2>
        {progress.length === 0 ? (
          <p className="mt-3 text-muted-foreground">
            You haven&apos;t started reading yet.{" "}
            <Link href="/explore" className="text-accent hover:underline">
              Browse the library
            </Link>
            .
          </p>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {progress.map((p) => (
              <Link
                key={p._id}
                href={`/reader/${p.listing._id}`}
                className="group flex gap-4 rounded-2xl border border-border bg-card p-4 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card"
              >
                <div className="relative h-24 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                  <Image src={p.listing.coverImage} alt={p.listing.title} fill className="object-cover" sizes="64px" />
                </div>
                <div className="flex flex-1 flex-col">
                  <p className="line-clamp-1 font-semibold text-foreground">{p.listing.title}</p>
                  <p className="text-xs text-muted-foreground">by {p.listing.author}</p>
                  <div className="mt-auto">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${p.percent}%` }} />
                    </div>
                    <span className="mt-1 block text-xs text-muted-foreground">{p.percent}% complete</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Shortcuts */}
      <section className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "My Library", icon: Library, href: "/orders" },
          { label: "Wishlist", icon: Heart, href: "/wishlist" },
          { label: user.role === "buyer" ? "Become a Seller" : "Seller Studio", icon: Store, href: "/seller" },
          ...(user.role === "admin" ? [{ label: "Admin Panel", icon: ShieldCheck, href: "/admin" }] : []),
        ].map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="group flex items-center justify-between rounded-2xl border border-border bg-card p-5 transition-all hover:border-accent/40"
          >
            <span className="flex items-center gap-3 font-medium text-foreground">
              <s.icon className="h-5 w-5 text-accent" /> {s.label}
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
          </Link>
        ))}
      </section>
    </div>
  );
}
