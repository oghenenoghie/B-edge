"use client";

import { useCallback, useEffect, useState } from "react";
import { ArtworkCard } from "@/components/art/ArtworkCard";
import { EmptyState } from "@/components/common/EmptyState";
import { StaggerGroup, StaggerItem } from "@/components/motion/Stagger";
import { Button, LinkButton } from "@/components/ui/button";
import { forgetSaved, useSavedWorks } from "@/lib/saved-works";
import type { Artwork } from "@/types";

type State = { status: "loading" } | { status: "error" } | { status: "ready"; works: Map<string, Artwork> };

export function SavedWorks() {
  const saved = useSavedWorks();
  const [state, setState] = useState<State>({ status: "loading" });

  const load = useCallback(async (ids: string[]) => {
    try {
      const response = await fetch("/api/saved?ids=" + ids.join(","));
      if (!response.ok) throw new Error();
      const { artworks } = (await response.json()) as { artworks: Artwork[] };
      const works = new Map(artworks.map((artwork) => [artwork.id, artwork]));
      setState({ status: "ready", works });
      // Works since taken off the site would otherwise stay in the count.
      forgetSaved(ids.filter((id) => !works.has(id)));
    } catch {
      setState({ status: "error" });
    }
  }, []);

  // Fetch again only for an id we have not loaded: removing a work needs no request.
  const missing = state.status === "ready" ? saved.some((id) => !state.works.has(id)) : state.status === "loading";
  useEffect(() => {
    if (missing && saved.length > 0) void load(saved);
  }, [missing, saved, load]);

  if (saved.length === 0) {
    return (
      <EmptyState heading="Nothing saved yet" action={<LinkButton variant="solid" href="/gallery">Browse the gallery</LinkButton>}>
        Select the heart beside a work to keep it here. Your list stays in this browser.
      </EmptyState>
    );
  }

  if (state.status === "error") {
    return (
      <div role="alert" className="flex flex-col items-start gap-5 py-16">
        <p className="font-body text-base text-ink/70">Your saved works couldn&apos;t be loaded.</p>
        <Button
          variant="solid"
          onClick={() => {
            setState({ status: "loading" });
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  if (state.status === "loading") {
    return (
      <div role="status" className="grid grid-cols-1 gap-x-8 gap-y-12 pt-10 sm:grid-cols-2 lg:grid-cols-3">
        <span className="sr-only">Loading your saved works</span>
        {saved.slice(0, 3).map((id) => (
          <div key={id} className="aspect-[4/5] animate-pulse bg-ink/10 motion-reduce:animate-none" />
        ))}
      </div>
    );
  }

  const works = saved.flatMap((id) => state.works.get(id) ?? []);
  return (
    <StaggerGroup className="grid grid-cols-1 gap-x-8 gap-y-12 pt-10 sm:grid-cols-2 lg:grid-cols-3">
      {works.map((work) => (
        <StaggerItem key={work.id}>
          <ArtworkCard artwork={work} />
        </StaggerItem>
      ))}
    </StaggerGroup>
  );
}
