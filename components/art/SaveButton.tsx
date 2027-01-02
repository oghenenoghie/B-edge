"use client";

import { HeartIcon } from "@/components/common/HeartIcon";
import { toggleSaved, useSavedWorks } from "@/lib/saved-works";
import { cn } from "@/lib/utils";

/** Saves a work to this visitor's list. Icon only unless `showLabel`. */
export function SaveButton({
  artworkId,
  title,
  showLabel = false,
  className,
}: {
  artworkId: string;
  title: string;
  showLabel?: boolean;
  className?: string;
}) {
  const saved = useSavedWorks().includes(artworkId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={showLabel ? undefined : "Save " + title}
      onClick={() => toggleSaved(artworkId)}
      className={cn(
        "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 font-body text-[0.68rem] uppercase tracking-[0.16em] text-ink/60 transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt",
        className,
      )}
    >
      <HeartIcon filled={saved} />
      {showLabel && (saved ? "Saved" : "Save this work")}
    </button>
  );
}
