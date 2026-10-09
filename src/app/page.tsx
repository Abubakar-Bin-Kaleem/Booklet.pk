import { Hero } from "@/components/home/hero";
import { BookRail } from "@/components/home/book-rail";
import { CategoryGrid } from "@/components/home/category-grid";
import { Testimonials } from "@/components/home/testimonials";
import { Newsletter } from "@/components/home/newsletter";
import { getListings } from "@/lib/data";
import { ShieldCheck, Zap, BookOpen, Download } from "lucide-react";

export const revalidate = 120;

const FEATURES = [
  { icon: Zap, title: "Instant access", desc: "Read seconds after you pay — no waiting, no shipping." },
  { icon: BookOpen, title: "Beautiful reader", desc: "PDF, EPUB & comic readers with dark mode and bookmarks." },
  { icon: Download, title: "Own your books", desc: "Download purchased files and keep them forever." },
  { icon: ShieldCheck, title: "Secure payments", desc: "Encrypted checkout with Stripe, JazzCash & EasyPaisa." },
];

export default async function HomePage() {
  const [featured, trending, newspapers, comics] = await Promise.all([
    getListings({ featured: true, limit: 5 }),
    getListings({ trending: true, limit: 5 }),
    getListings({ type: "newspaper", limit: 5 }),
    getListings({ type: "comic", limit: 5 }),
  ]);

  return (
    <>
      <Hero />

      <section className="border-y border-border bg-card/50">
        <div className="container grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <f.icon className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-semibold text-foreground">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <BookRail
        accent="Editor's picks"
        title="Featured Books"
        subtitle="Hand-selected titles our team is reading right now."
        listings={featured}
        href="/explore?featured=true"
      />

      <BookRail
        accent="Hot right now"
        title="Trending This Week"
        subtitle="The most-loved reads across Booklet.pk."
        listings={trending}
        href="/explore?sort=popular"
      />

      <CategoryGrid />

      <BookRail
        accent="Daily"
        title="Trending Newspapers"
        subtitle="Stay informed with the latest editions."
        listings={newspapers}
        href="/explore?type=newspaper"
      />

      <BookRail
        accent="Pop culture"
        title="Popular Comics"
        subtitle="Dive into vivid stories and stunning art."
        listings={comics}
        href="/explore?type=comic"
      />

      <Testimonials />
      <Newsletter />
    </>
  );
}
