import type { Artwork, ArtworkImage } from "@/types";
import { wallFor, type Wall } from "@/lib/walls";

/** The slice of an artwork the wall and rack components need. Keeps client payloads small. */
export type HungWork = {
  slug: string;
  title: string;
  artist: string;
  year: number;
  materials: string;
  dimensions: string;
  /** Real size, when the dimensions text can be read. */
  cm: { width: number; height: number } | null;
  image: { src: string; alt: string; ratio: number };
  wall: Wall;
  /** Stands on a plinth instead of hanging. */
  stands: boolean;
};

const STANDING = new Set(["sculpture", "bronze", "woodwork"]);

export const primaryImage = (artwork: Artwork): ArtworkImage | undefined =>
  artwork.images.find((image) => image.isPrimary) ?? artwork.images[0];

/**
 * Reads "120 × 90 cm", "24 x 36 in" or "1.2 × 0.9 m". Catalogues disagree on whether height or
 * width comes first, so the photograph's own proportions decide which number is which.
 */
export function parseDimensions(text: string, imageRatio: number): HungWork["cm"] {
  const match = text.match(/(\d+(?:[.,]\d+)?)\s*(cm|mm|m|in|inches|ft|"|”)?\s*[x×X*]\s*(\d+(?:[.,]\d+)?)/);
  if (!match) return null;
  const a = Number(match[1].replace(",", "."));
  const b = Number(match[3].replace(",", "."));
  const unit = match[2] ?? text.slice((match.index ?? 0) + match[0].length).match(/\b(cm|mm|m|in|inches|ft)\b|["”]/)?.[0] ?? "cm";
  const scale = unit === "mm" ? 0.1 : unit === "m" ? 100 : unit === "ft" ? 30.48 : unit === "cm" ? 1 : 2.54;
  const [first, second] = [a * scale, b * scale];
  if (!(first > 1 && second > 1 && first < 1000 && second < 1000)) return null;
  const off = (ratio: number) => Math.abs(Math.log(ratio / imageRatio));
  return off(second / first) <= off(first / second)
    ? { width: second, height: first }
    : { width: first, height: second };
}

/** Returns null when a work has no photograph to hang. */
export function toHung(artwork: Artwork): HungWork | null {
  const image = primaryImage(artwork);
  if (!image) return null;
  const ratio = image.width > 0 && image.height > 0 ? image.width / image.height : 0.8;
  return {
    slug: artwork.slug,
    title: artwork.title,
    artist: artwork.artist.name,
    year: artwork.year,
    materials: artwork.materials || artwork.medium.name,
    dimensions: artwork.dimensions,
    cm: parseDimensions(artwork.dimensions, ratio),
    image: { src: image.path, alt: image.alt || `${artwork.title} by ${artwork.artist.name}`, ratio },
    wall: wallFor(artwork.movement.slug),
    stands: STANDING.has(artwork.movement.slug),
  };
}

export const hangAll = (artworks: Artwork[]): HungWork[] =>
  artworks.map(toHung).filter((work): work is HungWork => work !== null);
