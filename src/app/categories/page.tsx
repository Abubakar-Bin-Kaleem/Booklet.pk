import Link from "next/link";
import type { Metadata } from "next";
import * as Icons from "lucide-react";
import { CATEGORIES } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse every reading category on Booklet.pk.",
};

export default function CategoriesPage() {
  return (
    <div className="container py-12">
      <div className="mb-10 text-center">
        <h1 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">
          Browse Categories
        </h1>
        <p className="mt-2 text-muted-foreground">
          From timeless fiction to today&apos;s newspapers — find your genre.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat) => {
          const Icon = (Icons[cat.icon as keyof typeof Icons] || Icons.BookOpen) as Icons.LucideIcon;
          return (
            <Link
              key={cat.slug}
              href={`/explore?category=${cat.slug}`}
              className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-1 hover:border-accent/40 hover:shadow-card"
            >
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-accent group-hover:text-accent-foreground">
                <Icon className="h-7 w-7" />
              </span>
              <div>
                <h3 className="font-semibold text-foreground">{cat.name}</h3>
                <p className="text-sm text-muted-foreground">Explore {cat.name.toLowerCase()}</p>
              </div>
              <Icons.ArrowRight className="ml-auto h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
