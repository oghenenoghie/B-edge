import { NextResponse } from "next/server";
import { listArtworksByIds } from "@/lib/data";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
/** Matches MAX_SAVED in lib/saved-works.ts. */
const MAX_IDS = 100;

/** Public catalogue entries for the ids in a visitor's saved list. */
export async function GET(request: Request) {
  const ids = (new URL(request.url).searchParams.get("ids") ?? "")
    .split(",")
    .filter((id) => UUID.test(id))
    .slice(0, MAX_IDS);

  const artworks = ids.length ? await listArtworksByIds(ids) : [];
  return NextResponse.json({ artworks }, { headers: { "Cache-Control": "no-store" } });
}
