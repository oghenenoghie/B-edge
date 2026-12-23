import type { Metadata } from "next";
import { MovementRows } from "@/components/edge/MovementRows";
import { listArtworks, listMovementsWithCounts } from "@/lib/data";
import { movementRows } from "@/lib/movement-rows";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Movements",
  description: "Explore the ideas, periods and practices that shape the B-Edge art collection.",
};

export default async function MovementsPage() {
  const [movements, artworks] = await Promise.all([listMovementsWithCounts(), listArtworks()]);

  return (
    <main className="be">
      <section className="band band-walls index">
        <div className="band-head">
          <h1>Movements</h1>
          <p>Each one hangs on its own colour.</p>
        </div>
        <MovementRows movements={movementRows(movements, artworks)} />
      </section>
    </main>
  );
}
