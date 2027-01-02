"use client";

import { useEffect, useRef, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { formatPriceShort } from "@/lib/money";
import { countByBand, rangeToStops } from "@/lib/price-range";
import { cn } from "@/lib/utils";

const SETTLE_MS = 250;

/**
 * Two-handled price filter with a bar for each price band. Dragging updates
 * the bars and the count at once; the gallery itself is only refetched when
 * the handle is let go or the arrow keys rest.
 */
export function PriceRangeFilter({
  currency,
  stops,
  prices,
  min,
  max,
  onChange,
}: {
  currency: string;
  /** integer minor units, ascending; at least two */
  stops: number[];
  /** prices of the works the other filters leave in view */
  prices: number[];
  min?: number;
  max?: number;
  onChange: (range: { min?: number; max?: number }) => void;
}) {
  const last = stops.length - 1;
  const [[from, to], setBand] = useState<[number, number]>(() => rangeToStops(stops, min, max));

  // Follow the URL (Back, "Clear all") without remounting, which would take
  // keyboard focus off the handle after every step.
  const [appliedRange, setAppliedRange] = useState({ min, max });
  if (appliedRange.min !== min || appliedRange.max !== max) {
    setAppliedRange({ min, max });
    setBand(rangeToStops(stops, min, max));
  }

  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(settle.current), []);

  const counts = countByBand(prices, stops);
  const tallest = Math.max(...counts, 1);
  const inRange = prices.filter((price) => price >= stops[from] && price <= stops[to]).length;
  const money = (stop: number) => formatPriceShort(stops[stop], currency);

  return (
    <div>
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-body text-sm tabular-nums text-ink">
          {money(from)} – {money(to)}
        </span>
        <span className="shrink-0 font-body text-xs tabular-nums text-ink/60">
          {inRange} {inRange === 1 ? "work" : "works"}
        </span>
      </p>

      <svg
        className="mt-4 block h-14 w-full"
        viewBox={`0 0 ${counts.length} 1`}
        preserveAspectRatio="none"
        aria-hidden
      >
        {counts.map((count, band) => {
          const height = count / tallest;
          return (
            <rect
              key={band}
              x={band + 0.1}
              y={1 - height}
              width={0.8}
              height={height}
              className={cn("transition-colors duration-300", band >= from && band < to ? "fill-ink" : "fill-ink/15")}
            />
          );
        })}
      </svg>

      <Slider
        className="-mt-5"
        min={0}
        max={last}
        step={1}
        minStepsBetweenThumbs={1}
        value={[from, to]}
        onValueChange={([a, b]) => setBand([a, b])}
        onValueCommit={([a, b]) => {
          clearTimeout(settle.current);
          settle.current = setTimeout(
            () => onChange({ min: a === 0 ? undefined : stops[a], max: b === last ? undefined : stops[b] }),
            SETTLE_MS,
          );
        }}
        thumbs={[
          { label: "Lowest price", valueText: money(from) },
          { label: "Highest price", valueText: money(to) },
        ]}
      />
      <p className="font-body text-xs leading-5 text-ink/60">Works priced on request are left out of a price range.</p>
    </div>
  );
}
