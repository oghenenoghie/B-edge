import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArtworkCard } from "@/components/art/ArtworkCard";
import { EdgeRow } from "@/components/edge/EdgeRow";
import { RoomTitle } from "@/components/edge/RoomTitle";
import { getArtist, listArtworks } from "@/lib/data";
import { hangAll } from "@/lib/hang";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const artist = await getArtist(params.slug);
  if (!artist) return {};
  return { title: artist.name, description: artist.statement ?? artist.bio };
}

const RACK_LIMIT = 11;

export default async function ArtistPage({ params }: { params: { slug: string } }) {
  const artist = await getArtist(params.slug);
  if (!artist) notFound();

  const artworks = await listArtworks({ artist: artist.slug });
  const rack = hangAll(artworks).slice(0, RACK_LIMIT);
  const inRack = new Set(rack.map((work) => work.slug));
  const rest = artworks.filter((artwork) => !inRack.has(artwork.slug));

  return (
    <main className="be">
      <section className="room artist">
        <RoomTitle>{artist.name}</RoomTitle>
        <div>
          <div className="room-era">
            {artist.portrait && (
              <Image src={artist.portrait} alt={`Portrait of ${artist.name}`} width={440} height={550} priority className="mb-5 h-auto w-full max-w-[280px]" />
            )}
            <Link href="/artists" className="text-link">
              All artists
            </Link>
          </div>
          <div>
            {artist.statement && <p className="room-essay">{artist.statement}</p>}
            {artist.bio && <p className={artist.statement ? "room-extra" : "room-essay"}>{artist.bio}</p>}
          </div>
        </div>
      </section>

      {rack.length > 0 && (
        <EdgeRow works={rack} initialSlug={rack[0].slug} heading={<h2>{artworks.length === 1 ? "One work" : `${artworks.length} works`}</h2>} />
      )}

      {artworks.length === 0 && (
        <section className="room-empty">
          <h2>No works listed yet</h2>
          <Link href="/gallery" className="text-link">
            Go to the gallery
          </Link>
        </section>
      )}

      {rest.length > 0 && (
        <section className="grid-rest">
          <h2>More by {artist.name}</h2>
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
