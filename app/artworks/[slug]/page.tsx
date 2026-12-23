import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EdgeRow } from "@/components/edge/EdgeRow";
import { Elevation, isSized } from "@/components/edge/Elevation";
import { EnquirySheet } from "@/components/edge/EnquirySheet";
import { LookCloser } from "@/components/edge/LookCloser";
import { getArtwork, listArtworks } from "@/lib/data";
import { hangAll, toHung } from "@/lib/hang";
import { formatPrice } from "@/lib/money";
import { inkHex, wallFor } from "@/lib/walls";
import type { Artwork } from "@/types";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const artwork = await getArtwork(params.slug);
  if (!artwork) return {};

  const primary = artwork.images.find((image) => image.isPrimary) ?? artwork.images[0];
  const title = artwork.title + " — " + artwork.artist.name;

  return {
    title,
    description: artwork.description,
    openGraph: primary ? {
      title,
      description: artwork.description,
      images: [{ url: primary.path, width: primary.width, height: primary.height, alt: primary.alt }],
    } : undefined,
    twitter: primary ? { card: "summary_large_image", title, description: artwork.description, images: [primary.path] } : undefined,
  };
}

export default async function ArtworkDetailPage({ params }: { params: { slug: string } }) {
  const artwork = await getArtwork(params.slug);
  if (!artwork) notFound();

  const work = toHung(artwork);
  const wall = wallFor(artwork.movement.slug);
  const extraViews = artwork.images.filter((image) => image.path !== work?.image.src);

  // Next in the rack: same artist first, then the same movement, then everything else on sale.
  const closeness = (other: Artwork) =>
    other.artist.id === artwork.artist.id ? 0 : other.movement.id === artwork.movement.id ? 1 : 2;
  const others = hangAll(
    (await listArtworks())
      .filter((other) => other.id !== artwork.id && (other.status !== "sold" || other.artist.id === artwork.artist.id))
      .sort((a, b) => closeness(a) - closeness(b)),
  ).slice(0, 10);

  return (
    <main className="be">
      <section className="work" data-wall={wall.ink} style={{ backgroundColor: wall.colour, color: inkHex(wall.ink) }}>
        {work ? (
          <Image
            src={work.image.src}
            alt={work.image.alt}
            width={Math.round(1400 * Math.min(1, work.image.ratio))}
            height={Math.round(1400 / Math.max(1, work.image.ratio))}
            priority
          />
        ) : (
          <p>No photograph yet.</p>
        )}
        <div className="work-label">
          <Link href={`/artists/${artwork.artist.slug}`} className="edge-name text-link">
            {artwork.artist.name}
          </Link>
          <h1 className="work-title">{artwork.title}</h1>
          <p>
            {[artwork.year, artwork.materials || artwork.medium.name, artwork.dimensions, artwork.edition]
              .filter(Boolean)
              .map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
          </p>
          <p>
            Hangs in{" "}
            <Link href={`/movements/${artwork.movement.slug}`} className="text-link inline">
              {artwork.movement.name}
            </Link>
          </p>
          <p className="work-price tabular-nums">{formatPrice(artwork.price, artwork.currency)}</p>
          <EnquirySheet
            work={{
              slug: artwork.slug,
              title: artwork.title,
              artist: artwork.artist.name,
              price: artwork.price,
              currency: artwork.currency,
              status: artwork.status,
            }}
          />
        </div>
      </section>

      {work && <LookCloser work={work} />}

      {artwork.description && (
        <section className="about-work">
          <h2>About this work</h2>
          <p>{artwork.description}</p>
        </section>
      )}

      {extraViews.length > 0 && (
        <section className="more-views" aria-label="More photographs">
          {extraViews.map((image) => (
            <Image key={image.path} src={image.path} alt={image.alt} width={image.width || 800} height={image.height || 1000} />
          ))}
        </section>
      )}

      {work && isSized(work) && (
        <section className="band">
          <div className="band-head">
            <h2>See its size</h2>
          </div>
          <Elevation works={[work]} bench linked={false} />
        </section>
      )}

      {others.length > 0 && <EdgeRow works={others} initialSlug={others[0].slug} heading={<h2>Next in the rack</h2>} />}
    </main>
  );
}
