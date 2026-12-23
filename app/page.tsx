import Image from "next/image";
import Link from "next/link";
import { EdgeRow } from "@/components/edge/EdgeRow";
import { Elevation, isSized } from "@/components/edge/Elevation";
import { MovementRows } from "@/components/edge/MovementRows";
import { getSellCalloutImage, listArtworks, listMovementsWithCounts } from "@/lib/data";
import { hangAll } from "@/lib/hang";
import { movementRows } from "@/lib/movement-rows";

export const dynamic = "force-dynamic";

const RACK_SIZE = 11;
const WALL_SIZE = 5;

export default async function Home() {
  const [artworks, movements, sellImage] = await Promise.all([
    listArtworks({ sort: "newest" }),
    listMovementsWithCounts(),
    getSellCalloutImage(),
  ]);

  const statusOrder = { available: 0, reserved: 1, sold: 2 } as const;
  const ranked = [...artworks].sort(
    (a, b) => Number(b.featured) - Number(a.featured) || statusOrder[a.status] - statusOrder[b.status],
  );
  const hung = hangAll(ranked);
  const rack = hung.slice(0, RACK_SIZE);
  // The rack opens on its third canvas, so the lead work goes there.
  if (rack.length > 3) rack.splice(2, 0, ...rack.splice(0, 1));
  const lead = rack.length > 3 ? rack[2] : rack[0];
  const wall = hung.filter(isSized).slice(0, WALL_SIZE);
  const heading = <h1>Turn it to face you.</h1>;

  return (
    <main className="be">
      {rack.length > 0 ? (
        <EdgeRow works={rack} initialSlug={lead.slug} hero heading={heading} />
      ) : (
        <section className="room">
          {heading}
          <Link href="/sell" className="text-link">
            Submit the first work
          </Link>
        </section>
      )}

      {wall.length > 0 && (
        <section className="band">
          <div className="band-head">
            <h2>On the wall</h2>
            <p>
              Every work at its true size, next to a person 165 cm tall.{" "}
              <Link href="/gallery" className="text-link inline">
                See the whole gallery
              </Link>
            </p>
          </div>
          <Elevation works={wall} />
        </section>
      )}

      <section className="band band-walls">
        <div className="band-head">
          <h2>Movements</h2>
          <p>Each one hangs on its own colour.</p>
        </div>
        <MovementRows movements={movementRows(movements, artworks)} />
      </section>

      <section className="sell">
        <h2>Your work belongs on a wall.</h2>
        {sellImage && (
          <Image src={sellImage.path} alt={sellImage.alt} width={sellImage.width} height={sellImage.height} className="sell-image" />
        )}
        <Link href="/sell" className="button">
          Submit a work
        </Link>
      </section>
    </main>
  );
}
