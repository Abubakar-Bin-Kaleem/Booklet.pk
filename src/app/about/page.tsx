import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Users, Globe, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About",
  description: "Learn about Booklet.pk — Pakistan's premium digital reading marketplace.",
};

export default function AboutPage() {
  const values = [
    { icon: BookOpen, title: "Reader-first", desc: "Every decision starts with the reading experience." },
    { icon: Users, title: "Empowering authors", desc: "Fair tools for Pakistani writers and publishers." },
    { icon: Globe, title: "Accessible", desc: "Affordable knowledge for everyone, everywhere." },
    { icon: Heart, title: "Made with care", desc: "Crafted by readers, for readers." },
  ];

  return (
    <div className="container max-w-4xl py-14">
      <span className="text-sm font-semibold uppercase tracking-wide text-accent">Our story</span>
      <h1 className="mt-2 font-serif text-4xl font-bold text-foreground">
        We&apos;re building Pakistan&apos;s digital library.
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
        Booklet.pk was born from a simple belief: great reading should be instant, affordable and
        beautiful. We bring together books, newspapers, magazines and comics from publishers and
        independent authors across Pakistan — all in one elegant platform you can read anywhere.
      </p>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        Buy once and read forever. Download your files, pick up where you left off, and discover
        your next favourite story — whether it&apos;s timeless Urdu literature or the latest tech magazine.
      </p>

      <div className="mt-12 grid gap-5 sm:grid-cols-2">
        {values.map((v) => (
          <div key={v.title} className="rounded-2xl border border-border bg-card p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent">
              <v.icon className="h-5 w-5" />
            </span>
            <h3 className="mt-4 font-semibold text-foreground">{v.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{v.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 flex flex-wrap gap-3">
        <Button asChild variant="accent" size="lg">
          <Link href="/explore">Explore the library</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/seller">Become a seller</Link>
        </Button>
      </div>
    </div>
  );
}
