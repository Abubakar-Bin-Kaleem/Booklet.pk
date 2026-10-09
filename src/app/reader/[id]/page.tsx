"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Moon,
  Sun,
  ZoomIn,
  ZoomOut,
  Loader2,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import api from "@/lib/axios";
import { toast } from "sonner";

interface Content {
  title: string;
  author: string;
  type: string;
  fileUrl?: string;
  fileFormat?: string;
  images?: string[];
  pageCount?: number;
}

export default function ReaderPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const [content, setContent] = useState<Content | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dark, setDark] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [page, setPage] = useState(1);
  const [bookmarks, setBookmarks] = useState<number[]>([]);
  const [fullscreen, setFullscreen] = useState(false);

  const isComic = content?.type === "comic" && (content.images?.length ?? 0) > 0;
  const totalPages = isComic ? content!.images!.length : content?.pageCount || 0;

  useEffect(() => {
    api
      .get(`/listings/${id}/content`)
      .then(({ data }) => setContent(data.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
    api
      .get(`/reading-progress?listing=${id}`)
      .then(({ data }) => {
        if (data.data.progress) {
          setPage(data.data.progress.currentPage || 1);
          setBookmarks(data.data.progress.bookmarks || []);
        }
      })
      .catch(() => {});
  }, [id]);

  const saveProgress = useCallback(
    (nextPage: number, marks = bookmarks) => {
      api
        .post("/reading-progress", {
          listingId: id,
          currentPage: nextPage,
          totalPages,
          bookmarks: marks,
        })
        .catch(() => {});
    },
    [id, totalPages, bookmarks]
  );

  const goTo = (p: number) => {
    const clamped = Math.max(1, Math.min(p, totalPages || p));
    setPage(clamped);
    saveProgress(clamped);
  };

  const toggleBookmark = () => {
    const exists = bookmarks.includes(page);
    const next = exists ? bookmarks.filter((b) => b !== page) : [...bookmarks, page].sort((a, b) => a - b);
    setBookmarks(next);
    saveProgress(page, next);
    toast.success(exists ? "Bookmark removed" : "Bookmarked");
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen?.();
      setFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setFullscreen(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goTo(page + 1);
      if (e.key === "ArrowLeft") goTo(page - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-stone-900">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-stone-900 text-white">
        <p className="text-lg">{error || "Unable to open this title."}</p>
        <Button asChild variant="accent">
          <Link href={`/book/${id}`}>Go to book page</Link>
        </Button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn("flex h-screen flex-col transition-colors", dark ? "bg-stone-900" : "bg-cream-100")}
    >
      {/* Toolbar */}
      <header
        className={cn(
          "flex items-center justify-between gap-3 border-b px-4 py-3",
          dark ? "border-white/10 bg-stone-900/95 text-white" : "border-border bg-card text-foreground"
        )}
      >
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push(`/book/${id}`)}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <p className="line-clamp-1 text-sm font-semibold">{content.title}</p>
            <p className="text-xs opacity-60">by {content.author}</p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="w-12 text-center text-xs tabular-nums">{Math.round(zoom * 100)}%</span>
          <Button variant="ghost" size="icon" onClick={() => setZoom((z) => Math.min(2.5, z + 0.1))}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleBookmark}>
            {bookmarks.includes(page) ? (
              <BookmarkCheck className="h-4 w-4 text-accent" />
            ) : (
              <Bookmark className="h-4 w-4" />
            )}
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setDark((d) => !d)}>
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleFullscreen}>
            {fullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
          </Button>
          <Button asChild variant="ghost" size="icon">
            <a href={`/api/listings/${id}/download`} title="Download">
              <Download className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </header>

      {/* Viewer */}
      <div className="relative flex-1 overflow-auto">
        {isComic ? (
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              className="relative transition-transform"
              style={{ transform: `scale(${zoom})`, width: "min(900px, 100%)" }}
            >
              <Image
                src={content.images![page - 1]}
                alt={`Page ${page}`}
                width={900}
                height={1300}
                className="h-auto w-full rounded-lg shadow-2xl"
                unoptimized
              />
            </div>
          </div>
        ) : content.fileUrl ? (
          <div className="h-full p-2" style={{ filter: dark ? "invert(0.92) hue-rotate(180deg)" : "none" }}>
            <iframe
              src={`${content.fileUrl}#zoom=${Math.round(zoom * 100)}`}
              className="h-full w-full rounded-lg border-0 bg-white"
              title={content.title}
            />
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-center text-white/70">
            <p>No readable file is attached to this title yet.</p>
          </div>
        )}
      </div>

      {/* Pager (comics) */}
      {isComic && (
        <footer
          className={cn(
            "flex items-center justify-center gap-4 border-t px-4 py-3",
            dark ? "border-white/10 bg-stone-900/95 text-white" : "border-border bg-card text-foreground"
          )}
        >
          <Button variant="ghost" size="icon" onClick={() => goTo(page - 1)} disabled={page <= 1}>
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <span className="text-sm tabular-nums">
            Page {page} / {totalPages}
          </span>
          <Button variant="ghost" size="icon" onClick={() => goTo(page + 1)} disabled={page >= totalPages}>
            <ChevronRight className="h-5 w-5" />
          </Button>
        </footer>
      )}
    </div>
  );
}
