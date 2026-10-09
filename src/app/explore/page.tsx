"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { SlidersHorizontal, Search, X } from "lucide-react";
import { BookCard, BookCardSkeleton } from "@/components/book/book-card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { CATEGORIES, CONTENT_TYPES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import api from "@/lib/axios";
import type { Listing } from "@/types";

const TYPE_LABELS: Record<string, string> = {
  book: "Books",
  newspaper: "Newspapers",
  magazine: "Magazines",
  comic: "Comics",
  pdf: "PDFs",
};

function ExploreContent() {
  const params = useSearchParams();
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState(params.get("q") || "");
  const [showFilters, setShowFilters] = useState(false);

  const type = params.get("type") || "";
  const category = params.get("category") || "";
  const sort = params.get("sort") || "newest";

  const setParam = useCallback(
    (key: string, value: string) => {
      const sp = new URLSearchParams(Array.from(params.entries()));
      if (value) sp.set(key, value);
      else sp.delete(key);
      router.push(`/explore?${sp.toString()}`);
    },
    [params, router]
  );

  useEffect(() => {
    setLoading(true);
    const sp = new URLSearchParams(Array.from(params.entries()));
    sp.set("limit", "24");
    api
      .get(`/listings?${sp.toString()}`)
      .then(({ data }) => {
        setListings(data.data.items);
        setTotal(data.data.pagination.total);
      })
      .catch(() => setListings([]))
      .finally(() => setLoading(false));
  }, [params]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setParam("q", search.trim());
  };

  const activeFilters = [type, category, params.get("q")].filter(Boolean).length;

  return (
    <div className="container py-10">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">
          Explore the Library
        </h1>
        <p className="mt-2 text-muted-foreground">
          {loading ? "Loading…" : `${total} ${total === 1 ? "title" : "titles"} ready to read`}
        </p>
      </motion.div>

      <form onSubmit={onSearch} className="relative mt-6 max-w-2xl">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title, author or keyword…"
          className="h-12 rounded-full pl-11"
        />
      </form>

      {/* Type pills */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setParam("type", "")}
          className={cn(
            "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
            !type ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-muted"
          )}
        >
          All
        </button>
        {CONTENT_TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setParam("type", t)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              type === t ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:bg-muted"
            )}
          >
            {TYPE_LABELS[t]}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowFilters((v) => !v)}>
            <SlidersHorizontal className="h-4 w-4" /> Filters
            {activeFilters > 0 && (
              <span className="ml-1 rounded-full bg-accent px-1.5 text-xs text-accent-foreground">
                {activeFilters}
              </span>
            )}
          </Button>
          <Select value={sort} onChange={(e) => setParam("sort", e.target.value)} className="h-9 w-auto">
            <option value="newest">Newest</option>
            <option value="popular">Most popular</option>
            <option value="rating">Top rated</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </Select>
        </div>
      </div>

      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="mt-4 overflow-hidden rounded-2xl border border-border bg-card p-5"
        >
          <div className="mb-2 text-sm font-semibold text-foreground">Categories</div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.slug}
                onClick={() => setParam("category", category === c.slug ? "" : c.slug)}
                className={cn(
                  "rounded-full border px-3 py-1 text-sm transition-colors",
                  category === c.slug
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-border text-muted-foreground hover:border-accent/40"
                )}
              >
                {c.name}
              </button>
            ))}
          </div>
          {activeFilters > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-4"
              onClick={() => router.push("/explore")}
            >
              <X className="h-4 w-4" /> Clear all filters
            </Button>
          )}
        </motion.div>
      )}

      {/* Grid */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <BookCardSkeleton key={i} />)
          : listings.map((l, i) => <BookCard key={l._id} listing={l} index={i} />)}
      </div>

      {!loading && listings.length === 0 && (
        <div className="py-24 text-center">
          <p className="text-lg font-medium text-foreground">No titles found</p>
          <p className="mt-1 text-muted-foreground">Try adjusting your search or filters.</p>
          <Button variant="outline" className="mt-4" onClick={() => router.push("/explore")}>
            Reset
          </Button>
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="container py-20 text-center text-muted-foreground">Loading…</div>}>
      <ExploreContent />
    </Suspense>
  );
}
