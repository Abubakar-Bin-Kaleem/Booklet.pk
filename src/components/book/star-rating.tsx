"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({
  value = 0,
  count,
  size = 14,
  interactive = false,
  onChange,
  className,
}: {
  value?: number;
  count?: number;
  size?: number;
  interactive?: boolean;
  onChange?: (v: number) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <div className="flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            disabled={!interactive}
            onClick={() => onChange?.(i)}
            className={cn(interactive && "cursor-pointer transition-transform hover:scale-110")}
            aria-label={`${i} star`}
          >
            <Star
              style={{ width: size, height: size }}
              className={cn(
                i <= Math.round(value)
                  ? "fill-amber-400 text-amber-400"
                  : "fill-transparent text-muted-foreground/40"
              )}
            />
          </button>
        ))}
      </div>
      {typeof count === "number" && (
        <span className="text-xs text-muted-foreground">
          {value ? value.toFixed(1) : "New"}
          {count > 0 && ` (${count})`}
        </span>
      )}
    </div>
  );
}
