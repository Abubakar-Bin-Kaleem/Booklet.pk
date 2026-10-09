"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/explore", label: "All Library" },
      { href: "/explore?type=book", label: "Books" },
      { href: "/explore?type=newspaper", label: "Newspapers" },
      { href: "/explore?type=comic", label: "Comics" },
      { href: "/explore?type=magazine", label: "Magazines" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About Us" },
      { href: "/contact", label: "Contact" },
      { href: "/seller", label: "Sell on Booklet" },
      { href: "/categories", label: "Categories" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms & Conditions" },
    ],
  },
];

export function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/reader")) return null;

  return (
    <footer className="mt-24 border-t border-border bg-cream-100">
      <div className="container grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Pakistan&apos;s premium digital reading marketplace. Discover books, newspapers,
            magazines and comics — buy once, read anywhere, forever.
          </p>
          <div className="mt-5 flex gap-3">
            {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
                aria-label="Social link"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4 className="mb-4 text-sm font-semibold text-foreground">{col.title}</h4>
            <ul className="space-y-2.5">
              {col.links.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-border">
        <div className="container flex flex-col items-center justify-between gap-3 py-5 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Booklet.pk — Made with care in Pakistan.</p>
          <p>Buy once. Read forever.</p>
        </div>
      </div>
    </footer>
  );
}
