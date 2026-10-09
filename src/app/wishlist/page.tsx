"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookCard } from "@/components/book/book-card";
import { useAuth } from "@/components/providers/auth-provider";
import api from "@/lib/axios";
import type { Listing } from "@/types";

export default function WishlistPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login?redirect=/wishlist");
  }, [authLoading, user, router]);

  useEffect(() => {
    api
      .get("/users/wishlist")
      .then(({ data }) => setItems(data.data.wishlist))
      .catch(() => {})
      .finally(() => setLoading(false));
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
      <h1 className="font-serif text-3xl font-bold text-foreground">Your Wishlist</h1>
      <p className="mt-1 text-muted-foreground">Titles you&apos;re saving for later.</p>

      {items.length === 0 ? (
        <div className="mt-12 flex flex-col items-center text-center">
          <span className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-secondary">
            <Heart className="h-9 w-9 text-muted-foreground" />
          </span>
          <p className="text-lg font-medium text-foreground">Your wishlist is empty</p>
          <Button asChild className="mt-6" variant="accent">
            <Link href="/explore">Find something to love</Link>
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((l, i) => (
            <BookCard key={l._id} listing={l} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
