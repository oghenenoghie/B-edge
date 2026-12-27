import { cn } from "@/lib/utils";
import { labelText } from "@/lib/label";
import { formatPrice } from "@/lib/money";
import type { Artwork } from "@/types";

const TONES = {
  light: { strong: "text-ink", soft: "text-ink/60" },
  dark: { strong: "text-gesso", soft: "text-ash" },
} as const;

/** The museum label. `tone` is the wall it hangs on: light (gesso) or dark (ink). */
export function Placard({
  artwork,
  className,
  tone = "light",
}: {
  artwork: Artwork;
  className?: string;
  tone?: keyof typeof TONES;
}) {
  const { strong, soft } = TONES[tone];
  const { title, dimensions } = labelText(artwork);

  return (
    <div className={cn("space-y-1", className)}>
      {/* Not cn(): tailwind-merge reads text-label as a colour and would drop it. */}
      <p className={`font-body text-label uppercase tracking-[0.16em] ${soft}`}>{artwork.artist.name}</p>
      <p className={cn("font-display text-lg italic", strong)}>
        {title}, {artwork.year}
      </p>
      <p className={cn("font-body text-sm", soft)}>{artwork.materials || artwork.medium.name}</p>
      <p className={cn("font-body text-sm tabular-nums", soft)}>{dimensions}</p>
      <p className={cn("font-body text-sm font-medium tabular-nums", strong)}>
        {formatPrice(artwork.price, artwork.currency)}
      </p>
    </div>
  );
}
