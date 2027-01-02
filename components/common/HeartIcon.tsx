import { cn } from "@/lib/utils";

const HEART = "M12 20.5 4.2 12.9a4.9 4.9 0 0 1 0-7 5 5 0 0 1 7 0l.8.8.8-.8a5 5 0 0 1 7 0 4.9 4.9 0 0 1 0 7Z";

/** Outline heart; the gilt fill grows in from the centre when `filled`. */
export function HeartIcon({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn("h-5 w-5", className)} aria-hidden>
      <path
        d={HEART}
        className={cn(
          "origin-center fill-gilt transition duration-500 ease-out motion-reduce:transition-opacity",
          filled ? "scale-100 opacity-100" : "scale-50 opacity-0 motion-reduce:scale-100",
        )}
      />
      <path d={HEART} stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
    </svg>
  );
}
