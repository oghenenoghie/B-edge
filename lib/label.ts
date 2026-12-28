import type { Artwork } from "@/types";

/** A measurement running to the end of the text, e.g. "3ft 5inch by 2ft 5inch". */
const TRAILING_MEASUREMENT = /\s*\d+(?:\.\d+)?\s*(?:ft|feet|foot|inch(?:es)?|in|cm|m)\b.*$/i;

const squash = (text: string) => text.replace(/\s+/g, "").toLowerCase();

/**
 * Title and dimensions as the museum label should read them. Some records
 * carry the size in both fields ("Eyo masquerade 3ft by 2 ft" / "3ft by 2 ft"),
 * which would print it twice. The size is only dropped from the title when the
 * dimensions field holds the very same measurement; anything that disagrees is
 * left exactly as entered.
 */
export function labelText({ title, dimensions }: Pick<Artwork, "title" | "dimensions">) {
  const measurement = title.match(TRAILING_MEASUREMENT)?.[0].trim();
  if (!measurement || !squash(dimensions).endsWith(squash(measurement))) return { title, dimensions };

  const name = title.slice(0, title.lastIndexOf(measurement)).replace(/[\s,.]+$/, "");
  if (!name) return { title, dimensions };

  return {
    title: name,
    dimensions: squash(dimensions) === squash(title) ? measurement : dimensions,
  };
}
