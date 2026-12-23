import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtworkCard } from "@/components/art/ArtworkCard";
import { Elevation, isSized } from "@/components/edge/Elevation";
import { RoomTitle } from "@/components/edge/RoomTitle";
import { getMovement, listArtworks, listMovementsWithCounts } from "@/lib/data";
import { hangAll } from "@/lib/hang";
import { inkHex, wallFor } from "@/lib/walls";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const movement = await getMovement(params.slug);
  if (!movement) return {};
  return {
    title: movement.name,
    description: movement.summary,
    openGraph: movement.heroImage ? { title: movement.name, description: movement.summary, images: [{ url: movement.heroImage, alt: movement.name }] } : undefined,
    twitter: movement.heroImage ? { card: "summary_large_image", title: movement.name, description: movement.summary, images: [movement.heroImage] } : undefined,
  };
}

const WALL_LIMIT = 10;

export default async function MovementPage({ params }: { params: { slug: string } }) {
  const movement = await getMovement(params.slug);
  if (!movement) notFound();

  const [artworks, movements] = await Promise.all([
    listArtworks({ movement: movement.slug }),
    listMovementsWithCounts(),
  ]);
  const wall = wallFor(movement.slug);
  const onWall = hangAll(artworks).filter(isSized).slice(0, WALL_LIMIT);
  const hungSlugs = new Set(onWall.map((work) => work.slug));
  const rest = artworks.filter((artwork) => !hungSlugs.has(artwork.slug));
  const elsewhere = movements.find((other) => other.id !== movement.id && other.artworkCount > 0);

  return (
    <main className="be" data-wall={wall.ink} style={{ backgroundColor: wall.colour, color: inkHex(wall.ink) }}>
      <section className="room">
        <RoomTitle>{movement.name}</RoomTitle>
        <div>
          <p className="room-era">{movement.era}</p>
          <div>
            <p className="room-essay">{movement.blurb || movement.summary}</p>
            {movement.blurb && movement.summary !== movement.blurb && <p className="room-extra">{movement.summary}</p>}
          </div>
        </div>
      </section>

      {onWall.length > 0 && (
        <section className="band on-wall">
          <Elevation works={onWall} />
        </section>
      )}

      {artworks.length === 0 && (
        <section className="room-empty">
          <h2>Nothing hanging here yet</h2>
          {elsewhere && (
            <Link href={`/movements/${elsewhere.slug}`} className="text-link">
              Go to {elsewhere.name}
            </Link>
          )}
        </section>
      )}

      {rest.length > 0 && (
        <section className="grid-rest">
          <h2>{onWall.length > 0 ? `More in ${movement.name}` : `Works in ${movement.name}`}</h2>
          <div className="mt-9 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((artwork) => (
              <ArtworkCard key={artwork.id} artwork={artwork} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
