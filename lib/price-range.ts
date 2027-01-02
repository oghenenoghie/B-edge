import type { ArtworkStatus } from "@/types";

/** One priced work, reduced to what the gallery's price filter needs. */
export type PricePoint = {
  currency: string;
  /** integer minor units */
  price: number;
  movement: string;
  status: ArtworkStatus;
};

export type PriceRange = {
  currency: string;
  /** integer minor units, inclusive; absent = open-ended */
  min?: number;
  max?: number;
};

const MAX_BANDS = 20;

/** Rounds to two significant figures, staying on whole integers. */
function roundTo2(value: number, direction: "floor" | "ceil" | "round"): number {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(Math.max(value, 1))) - 1);
  return Math[direction](value / step) * step;
}

/**
 * Round-number stops that span the given prices. Art prices are heavily
 * skewed, so stops grow by a constant ratio: on an even scale one expensive
 * bronze would squash every painting into the first bar.
 * Empty when there are fewer than two different prices to choose between.
 */
export function priceStops(prices: number[]): number[] {
  const positive = prices.filter((price) => price > 0);
  if (new Set(positive).size < 2) return [];

  const low = roundTo2(Math.min(...positive), "floor");
  const high = roundTo2(Math.max(...positive), "ceil");
  const ratio = (high / low) ** (1 / MAX_BANDS);

  const stops = [low];
  for (let i = 1; i < MAX_BANDS; i++) {
    const stop = roundTo2(low * ratio ** i, "round");
    if (stop > stops[stops.length - 1] && stop < high) stops.push(stop);
  }
  stops.push(high);
  return stops;
}

/** How many prices fall between each pair of neighbouring stops. */
export function countByBand(prices: number[], stops: number[]): number[] {
  const counts = new Array<number>(Math.max(stops.length - 1, 0)).fill(0);
  for (const price of prices) {
    if (price < stops[0] || price > stops[stops.length - 1]) continue;
    const next = stops.findIndex((stop) => stop > price);
    counts[next === -1 ? counts.length - 1 : next - 1] += 1;
  }
  return counts;
}

/** Nearest stops that still contain the range in the URL. */
export function rangeToStops(stops: number[], min?: number, max?: number): [number, number] {
  const last = stops.length - 1;
  const from = min === undefined ? 0 : Math.max(stops.findLastIndex((stop) => stop <= min), 0);
  const found = max === undefined ? last : stops.findIndex((stop) => stop >= max);
  const to = found === -1 ? last : found;
  return from < to ? [from, to] : [Math.max(to - 1, 0), Math.max(to, 1)];
}

function toMinorUnits(value: string | undefined): number | undefined {
  if (!value || !/^\d{1,15}$/.test(value)) return undefined;
  return Number(value);
}

/** Reads `?currency=&min=&max=`. Amounts mean nothing without their currency. */
export function parsePriceRange(params: { currency?: string; min?: string; max?: string }): PriceRange | undefined {
  if (typeof params.currency !== "string" || !/^[A-Z]{3}$/.test(params.currency)) return undefined;
  const min = toMinorUnits(params.min);
  const max = toMinorUnits(params.max);
  if (min === undefined && max === undefined) return undefined;
  return { currency: params.currency, min, max };
}
