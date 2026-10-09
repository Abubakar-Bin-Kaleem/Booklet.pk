import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { BookOpen, Sparkles, ShieldCheck } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="container grid min-h-[calc(100vh-4rem)] items-center gap-12 py-10 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md">{children}</div>

      <div className="relative hidden overflow-hidden rounded-3xl bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent/30 blur-3xl" />
        <div className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />

        <div className="relative">
          <Logo />
          <h2 className="mt-12 font-serif text-4xl font-bold leading-tight">
            Your entire library, <br /> in your pocket.
          </h2>
          <p className="mt-4 max-w-sm text-primary-foreground/80">
            Join thousands of readers buying and reading books, comics and newspapers across
            Pakistan — instantly.
          </p>
        </div>

        <ul className="relative space-y-4">
          {[
            { icon: Sparkles, text: "12,000+ titles across every genre" },
            { icon: BookOpen, text: "Read online with our beautiful reader" },
            { icon: ShieldCheck, text: "Secure payments & lifetime access" },
          ].map((item) => (
            <li key={item.text} className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                <item.icon className="h-5 w-5" />
              </span>
              <span className="text-primary-foreground/90">{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
