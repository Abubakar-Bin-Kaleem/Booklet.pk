"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { BookCard } from "@/components/book/book-card";
import type { Listing } from "@/types";

export function BookRail({
  title,
  subtitle,
  listings,
  href = "/explore",
  accent,
}: {
  title: string;
  subtitle?: string;
  listings: Listing[];
  href?: string;
  accent?: string;
}) {
  if (!listings?.length) return null;

  return (
    <section className="container py-12">
      <div className="mb-7 flex items-end justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          {accent && (
            <span className="text-sm font-semibold uppercase tracking-wide text-accent">
              {accent}
            </span>
          )}
          <h2 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
          {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
        </motion.div>
        <Link
          href={href}
          className="group hidden shrink-0 items-center gap-1 text-sm font-medium text-accent hover:underline sm:flex"
        >
          View all
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {listings.slice(0, 5).map((listing, i) => (
          <BookCard key={listing._id} listing={listing} index={i} />
        ))}
      </div>
    </section>
  );
}
