"use client";

import Link from "next/link";
import { HeartIcon } from "@/components/common/HeartIcon";
import { useSavedWorks } from "@/lib/saved-works";
import { cn } from "@/lib/utils";

/** Header link to the saved list, with how many works are on it. */
export function SavedLink({ active, className }: { active: boolean; className?: string }) {
  const count = useSavedWorks().length;

  return (
    <Link
      href="/saved"
      aria-current={active ? "page" : undefined}
      aria-label={count ? `Saved works, ${count}` : "Saved works"}
      className={cn(
        "flex h-11 min-w-11 items-center justify-center gap-1.5 font-body text-xs tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt",
        className,
      )}
    >
      <HeartIcon filled={count > 0} />
      {count > 0 && <span>{count}</span>}
    </Link>
  );
}
