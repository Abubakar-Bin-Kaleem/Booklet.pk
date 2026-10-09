"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, ShoppingCart, Flame, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "./star-rating";
import { useCart } from "@/components/providers/cart-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { formatPrice, cn } from "@/lib/utils";
import type { Listing } from "@/types";
import api from "@/lib/axios";
import { toast } from "sonner";
import { useState } from "react";

const TYPE_LABELS: Record<string, string> = {
  book: "Book",
  newspaper: "Newspaper",
  magazine: "Magazine",
  comic: "Comic",
  pdf: "PDF",
};

export function BookCard({ listing, index = 0 }: { listing: Listing; index?: number }) {
  const { add, has } = useCart();
  const { user } = useAuth();
  const [wished, setWished] = useState(false);
  const inCart = has(listing._id);
  const owned = user?.purchasedBooks?.includes(listing._id);

  const toggleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) return toast.error("Sign in to save to your wishlist");
    try {
      const { data } = await api.post("/users/wishlist", { listingId: listing._id });
      setWished(data.data.wishlisted);
      toast.success(data.data.wishlisted ? "Added to wishlist" : "Removed from wishlist");
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  const addToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    add(listing);
    toast.success("Added to cart");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.4) }}
    >
      <Link href={`/book/${listing._id}`} className="group block">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-card">
          <div className="relative aspect-[3/4] overflow-hidden bg-muted">
            <Image
              src={listing.coverImage}
              alt={listing.title}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute left-2 top-2 flex flex-col gap-1.5">
              <Badge variant="muted" className="bg-black/55 text-white backdrop-blur-sm">
                {TYPE_LABELS[listing.type] ?? listing.type}
              </Badge>
              {listing.isTrending && (
                <Badge variant="accent" className="gap-1">
                  <Flame className="h-3 w-3" /> Trending
                </Badge>
              )}
            </div>

            <button
              onClick={toggleWishlist}
              className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-foreground shadow-soft backdrop-blur transition-colors hover:bg-white"
              aria-label="Wishlist"
            >
              <Heart className={cn("h-4 w-4", wished && "fill-red-500 text-red-500")} />
            </button>

            <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center p-3 transition-transform duration-300 group-hover:translate-y-0">
              {owned ? (
                <span className="flex w-full items-center justify-center gap-1.5 rounded-full bg-emerald-600 py-2 text-sm font-medium text-white">
                  <Check className="h-4 w-4" /> In your library
                </span>
              ) : (
                <button
                  onClick={addToCart}
                  className="flex w-full items-center justify-center gap-1.5 rounded-full bg-primary py-2 text-sm font-medium text-primary-foreground shadow-card transition-colors hover:bg-primary/90"
                >
                  {inCart ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                  {inCart ? "In cart" : "Add to cart"}
                </button>
              )}
            </div>
          </div>

          <div className="space-y-1.5 p-3.5">
            <h3 className="line-clamp-1 font-semibold leading-tight text-foreground">
              {listing.title}
            </h3>
            <p className="line-clamp-1 text-xs text-muted-foreground">by {listing.author}</p>
            <div className="flex items-center justify-between pt-1">
              <StarRating value={listing.ratingAvg} count={listing.ratingCount} />
              <span className="font-serif text-lg font-bold text-primary">
                {listing.price === 0 ? "Free" : formatPrice(listing.price)}
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function BookCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="shimmer aspect-[3/4]" />
      <div className="space-y-2 p-3.5">
        <div className="shimmer h-4 w-3/4 rounded" />
        <div className="shimmer h-3 w-1/2 rounded" />
        <div className="shimmer h-5 w-1/3 rounded" />
      </div>
    </div>
  );
}
