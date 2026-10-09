"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ShoppingCart,
  Heart,
  BookOpen,
  Download,
  Check,
  Loader2,
  ShieldCheck,
  Eye,
  Globe,
  FileText,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/book/star-rating";
import { BookCard } from "@/components/book/book-card";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/components/providers/cart-provider";
import { useAuth } from "@/components/providers/auth-provider";
import { formatPrice, formatDate } from "@/lib/utils";
import api from "@/lib/axios";
import { toast } from "sonner";
import type { Listing, Review, Seller } from "@/types";

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { add, has } = useCart();
  const { user, refresh } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const owned = user?.purchasedBooks?.includes(String(id));

  useEffect(() => {
    setLoading(true);
    api
      .get(`/listings/${id}`)
      .then(({ data }) => {
        setListing(data.data.listing);
        setReviews(data.data.reviews);
        return api.get(`/listings?category=${data.data.listing.category}&limit=5`);
      })
      .then(({ data }) => setRelated(data.data.items.filter((l: Listing) => l._id !== id)))
      .catch(() => setListing(null))
      .finally(() => setLoading(false));
  }, [id]);

  const buyNow = () => {
    if (listing) add(listing);
    router.push("/checkout");
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/reviews", { listingId: id, rating, comment });
      toast.success("Thanks for your review!");
      const { data } = await api.get(`/listings/${id}`);
      setReviews(data.data.reviews);
      setListing(data.data.listing);
      setComment("");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const toggleWishlist = async () => {
    if (!user) return toast.error("Sign in to use your wishlist");
    try {
      const { data } = await api.post("/users/wishlist", { listingId: id });
      toast.success(data.data.wishlisted ? "Added to wishlist" : "Removed from wishlist");
      refresh();
    } catch (err: any) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="container py-24 text-center">
        <h1 className="font-serif text-2xl font-bold">Title not found</h1>
        <p className="mt-2 text-muted-foreground">
          This listing may have been removed, or the database hasn&apos;t been seeded yet.
        </p>
        <Button asChild className="mt-6">
          <Link href="/explore">Back to Explore</Link>
        </Button>
      </div>
    );
  }

  const seller = listing.seller as Seller;
  const gallery = [listing.coverImage, ...(listing.images || [])];
  const inCart = has(listing._id);

  return (
    <div className="container py-8">
      <Button variant="ghost" size="sm" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>

      <div className="grid gap-10 lg:grid-cols-[420px_1fr]">
        {/* Gallery */}
        <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}>
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-border bg-muted book-shadow">
            <Image
              src={gallery[activeImage]}
              alt={listing.title}
              fill
              className="object-cover"
              sizes="420px"
              priority
            />
          </div>
          {gallery.length > 1 && (
            <div className="mt-3 flex gap-2">
              {gallery.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`relative h-20 w-16 overflow-hidden rounded-lg border-2 ${
                    activeImage === i ? "border-accent" : "border-transparent"
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" sizes="64px" />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent" className="capitalize">{listing.type}</Badge>
            <Badge variant="muted" className="capitalize">{listing.category.replace("-", " ")}</Badge>
            {listing.isTrending && <Badge variant="warning">Trending</Badge>}
          </div>

          <h1 className="font-serif text-3xl font-bold leading-tight text-foreground sm:text-4xl">
            {listing.title}
          </h1>
          <p className="text-lg text-muted-foreground">
            by <span className="font-medium text-foreground">{listing.author}</span>
          </p>

          <div className="flex items-center gap-4">
            <StarRating value={listing.ratingAvg} count={listing.ratingCount} size={18} />
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Eye className="h-4 w-4" /> {listing.views} views
            </span>
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Download className="h-4 w-4" /> {listing.downloadCount} downloads
            </span>
          </div>

          <div className="font-serif text-3xl font-bold text-primary">
            {listing.price === 0 ? "Free" : formatPrice(listing.price)}
          </div>

          <p className="leading-relaxed text-foreground/80">{listing.description}</p>

          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-card p-4 text-sm sm:grid-cols-4">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-accent" />
              <span>{listing.language}</span>
            </div>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-accent" />
              <span className="uppercase">{listing.fileFormat || "PDF"}</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-accent" />
              <span>{listing.pageCount || "—"} pages</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-accent" />
              <span>Lifetime</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 pt-2">
            {owned ? (
              <>
                <Button asChild size="lg" variant="accent">
                  <Link href={`/reader/${listing._id}`}>
                    <BookOpen className="h-4 w-4" /> Read now
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href={`/api/listings/${listing._id}/download`}>
                    <Download className="h-4 w-4" /> Download
                  </a>
                </Button>
              </>
            ) : (
              <>
                <Button size="lg" variant="accent" onClick={buyNow}>
                  Buy now — {listing.price === 0 ? "Free" : formatPrice(listing.price)}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => {
                    add(listing);
                    toast.success("Added to cart");
                  }}
                >
                  {inCart ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                  {inCart ? "In cart" : "Add to cart"}
                </Button>
              </>
            )}
            <Button size="lg" variant="ghost" onClick={toggleWishlist}>
              <Heart className="h-4 w-4" /> Wishlist
            </Button>
          </div>

          {/* Seller */}
          {seller?.name && (
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <Avatar>
                <AvatarImage src={seller.avatar} />
                <AvatarFallback>{seller.name.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-1.5 font-medium text-foreground">
                  {seller.name}
                  {seller.isVerifiedSeller && <ShieldCheck className="h-4 w-4 text-accent" />}
                </div>
                <p className="text-sm text-muted-foreground">Verified publisher on Booklet.pk</p>
              </div>
            </div>
          )}
        </motion.div>
      </div>

      {/* Reviews */}
      <section className="mt-16">
        <h2 className="font-serif text-2xl font-bold text-foreground">
          Ratings &amp; Reviews ({reviews.length})
        </h2>

        {owned && (
          <form onSubmit={submitReview} className="mt-5 rounded-2xl border border-border bg-card p-5">
            <div className="mb-3 flex items-center gap-3">
              <span className="text-sm font-medium">Your rating:</span>
              <StarRating value={rating} interactive size={22} onChange={setRating} />
            </div>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts about this title…"
            />
            <Button type="submit" className="mt-3" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit review
            </Button>
          </form>
        )}

        <div className="mt-6 space-y-4">
          {reviews.length === 0 && (
            <p className="text-muted-foreground">No reviews yet. Be the first to review!</p>
          )}
          {reviews.map((r) => (
            <div key={r._id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={r.user?.avatar} />
                  <AvatarFallback>{r.user?.name?.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium text-foreground">{r.user?.name}</div>
                  <div className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</div>
                </div>
                <div className="ml-auto">
                  <StarRating value={r.rating} />
                </div>
              </div>
              {r.comment && <p className="mt-3 text-foreground/80">{r.comment}</p>}
            </div>
          ))}
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="font-serif text-2xl font-bold text-foreground">You may also like</h2>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {related.slice(0, 5).map((l, i) => (
              <BookCard key={l._id} listing={l} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
