import type { MovementRow } from "@/components/edge/MovementRows";
import { primaryImage } from "@/lib/hang";
import type { Artwork, Movement } from "@/types";

/** Movements in order, each with its own image or, failing that, one of its works. */
export function movementRows(movements: Movement[], artworks: Artwork[]): MovementRow[] {
  return [...movements]
    .sort((a, b) => a.sort - b.sort)
    .map(({ id, slug, name, summary, heroImage }) => {
      const work = artworks.find((artwork) => artwork.movement.id === id && artwork.images.length > 0);
      return { slug, name, summary, image: heroImage ?? (work && primaryImage(work)?.path) };
    });
}
