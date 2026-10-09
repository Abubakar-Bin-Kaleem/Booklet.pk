"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const FLOATING_BOOKS = [
  { src: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&q=80", className: "left-0 top-4 rotate-[-8deg]", delay: 0 },
  { src: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&q=80", className: "right-4 top-0 rotate-[6deg]", delay: 0.6 },
  { src: "https://images.unsplash.com/photo-1532012197267-da84d127e765?w=300&q=80", className: "bottom-8 left-10 rotate-[5deg]", delay: 1.2 },
  { src: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=300&q=80", className: "bottom-0 right-0 rotate-[-6deg]", delay: 0.3 },
];

export function Hero() {
  return (
    <section className="gradient-warm relative overflow-hidden">
      <div className="container grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-1.5 text-sm font-medium text-foreground/70 backdrop-blur">
            <Sparkles className="h-4 w-4 text-accent" />
            Pakistan&apos;s premium digital bookstore
          </div>

          <h1 className="font-serif text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Your Digital <br />
            <span className="relative text-accent">
              Book Platform
              <svg className="absolute -bottom-2 left-0 w-full" height="12" viewBox="0 0 200 12" fill="none">
                <path d="M2 9C50 3 150 3 198 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-accent/40" />
              </svg>
            </span>
          </h1>

          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground text-balance">
            Browse, buy and read books, newspapers, magazines and comics instantly.
            Buy once, read forever — beautifully, on any device.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" variant="accent">
              <Link href="/explore">
                Explore Library <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/orders">
                <BookOpen className="h-4 w-4" /> Start Reading
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link href="/seller">Sell Your Books</Link>
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            {[
              { value: "12K+", label: "Titles" },
              { value: "4.8", label: "Avg rating", icon: true },
              { value: "30K+", label: "Readers" },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="flex items-center gap-1 font-serif text-2xl font-bold text-foreground">
                  {stat.value}
                  {stat.icon && <Star className="h-5 w-5 fill-amber-400 text-amber-400" />}
                </div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="relative hidden h-[460px] lg:block">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="absolute inset-0"
          >
            {FLOATING_BOOKS.map((book, i) => (
              <motion.div
                key={i}
                animate={{ y: [0, -16, 0] }}
                transition={{ duration: 6, repeat: Infinity, delay: book.delay, ease: "easeInOut" }}
                className={`absolute h-56 w-40 overflow-hidden rounded-xl book-shadow ${book.className}`}
              >
                <Image src={book.src} alt="Featured book" fill className="object-cover" sizes="160px" />
              </motion.div>
            ))}
            <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
