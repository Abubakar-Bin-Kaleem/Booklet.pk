import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BookX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-secondary text-muted-foreground">
        <BookX className="h-10 w-10" />
      </span>
      <h1 className="font-serif text-5xl font-bold text-foreground">404</h1>
      <p className="mt-3 text-lg text-muted-foreground">
        This page seems to have wandered off the shelf.
      </p>
      <div className="mt-7 flex gap-3">
        <Button asChild variant="accent">
          <Link href="/">Back home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/explore">Explore Library</Link>
        </Button>
      </div>
    </div>
  );
}
