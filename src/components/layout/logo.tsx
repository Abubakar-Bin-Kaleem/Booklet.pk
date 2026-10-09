import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)}>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft transition-transform group-hover:-rotate-6">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" strokeLinejoin="round" />
          <path d="M20 18v3H6.5A2.5 2.5 0 0 1 4 18.5" />
          <path d="M9 7.5h7M9 11h5" strokeLinecap="round" />
        </svg>
      </span>
      {!compact && (
        <span className="font-serif text-xl font-bold tracking-tight text-foreground">
          Booklet<span className="text-accent">.pk</span>
        </span>
      )}
    </Link>
  );
}
