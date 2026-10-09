"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import * as Icons from "lucide-react";
import { CATEGORIES } from "@/lib/constants";

export function CategoryGrid() {
  return (
    <section className="container py-12">
      <div className="mb-8 text-center">
        <span className="text-sm font-semibold uppercase tracking-wide text-accent">Browse</span>
        <h2 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
          Explore by Category
        </h2>
        <p className="mt-1 text-muted-foreground">Find your next favourite read across genres.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {CATEGORIES.map((cat, i) => {
          const Icon = (Icons[cat.icon as keyof typeof Icons] || Icons.BookOpen) as Icons.LucideIcon;
          return (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: Math.min(i * 0.04, 0.4) }}
            >
              <Link
                href={`/explore?category=${cat.slug}`}
                className="group flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-5 text-center shadow-soft transition-all hover:-translate-y-1 hover:border-accent/40 hover:shadow-card"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-sm font-medium text-foreground">{cat.name}</span>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
