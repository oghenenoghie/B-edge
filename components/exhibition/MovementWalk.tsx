"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArtworkImage } from "@/components/art/ArtworkImage";
import { Placard } from "@/components/art/Placard";
import { useLenis } from "@/components/motion/LenisProvider";
import { LinkButton } from "@/components/ui/button";
import { labelText } from "@/lib/label";
import { cn } from "@/lib/utils";
import type { Artwork, Movement } from "@/types";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export type MovementBay = { movement: Movement; artworkCount: number; works: Artwork[] };

/** Wire length and picture height for each hanging position, so a bay is not a row of equal cards. */
const HANGS = [
  { wire: "h-[3svh]", art: "[--art-h:40svh]" },
  { wire: "h-[9svh]", art: "[--art-h:31svh]" },
] as const;

const COUNT_WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

const PINNED = "(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)";

/**
 * A walk sideways along a daylight wall, one bay per movement, in historical
 * order. Works hang on wires from a picture rail and lean a degree or so with
 * the visitor's pace; the rail gilds as you go. On touch screens, short
 * windows and with reduced motion it is an ordinary strip to scroll by hand.
 */
export function MovementWalk({ bays }: { bays: MovementBay[] }) {
  const lenis = useLenis();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!section || !stage || !track) return;

    const media = gsap.matchMedia(section);
    media.add(PINNED, () => {
      const distance = () => Math.max(0, track.scrollWidth - stage.clientWidth);
      const size = () => {
        section.style.height = `${distance() + window.innerHeight}px`;
      };

      stage.scrollLeft = 0;
      stage.style.overflow = "hidden";
      size();
      ScrollTrigger.addEventListener("refreshInit", size);

      const lean = gsap.utils
        .toArray<HTMLElement>("[data-hang]")
        .map((el) => gsap.quickTo(el, "rotation", { duration: 0.9, ease: "power2.out" }));
      const settle = gsap.delayedCall(0.12, () => lean.forEach((to) => to(0))).pause();

      const walk = gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const angle = gsap.utils.clamp(-1.6, 1.6, self.getVelocity() / 1400);
              lean.forEach((to) => to(angle));
              settle.restart(true);
            },
          },
        })
        .to(track, { x: () => -distance() }, 0)
        .fromTo("[data-rail]", { scaleX: 0 }, { scaleX: 1 }, 0);
      triggerRef.current = walk.scrollTrigger ?? null;

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", size);
        triggerRef.current = null;
        section.style.height = "";
        stage.style.overflow = "";
      };
    });

    return () => media.revert();
  }, [bays]);

  // Tabbing to a work that is still off to the side walks the wall to it.
  function onFocus(event: React.FocusEvent<HTMLDivElement>) {
    const trigger = triggerRef.current;
    const stage = stageRef.current;
    const track = trackRef.current;
    if (!trigger || !stage || !track || !event.target.matches(":focus-visible")) return;
    stage.scrollLeft = 0;
    const offset = event.target.getBoundingClientRect().left - track.getBoundingClientRect().left;
    const top = gsap.utils.clamp(trigger.start, trigger.end, trigger.start + offset - stage.clientWidth * 0.35);
    if (lenis) lenis.scrollTo(top, { immediate: true });
    else window.scrollTo({ top });
  }

  if (bays.length === 0) return null;

  return (
    <section ref={sectionRef} aria-labelledby="movement-walk-title" className="relative bg-gesso text-ink">
      <div
        ref={stageRef}
        onFocus={onFocus}
        className="no-scrollbar sticky top-0 overflow-x-auto overflow-y-hidden pb-14 pt-24 lg:h-[100svh] lg:min-h-[720px] lg:pb-0"
      >
        <div aria-hidden className="pointer-events-none absolute left-0 top-24 h-px w-full bg-ink/20 max-lg:hidden" />
        <div aria-hidden data-rail className="pointer-events-none absolute left-0 top-24 h-px w-full origin-left scale-x-0 bg-gilt max-lg:hidden" />

        <div ref={trackRef} className="flex w-max gap-16 px-6 sm:px-10 lg:h-full lg:gap-[9vw] lg:px-16 lg:pr-[14vw]">
          <div className="flex w-[74vw] max-w-lg shrink-0 flex-col justify-center lg:w-[38vw] lg:pb-24">
            <h2 id="movement-walk-title" className="text-balance font-display text-display-lg font-medium">
              Walk the wall, movement by movement
            </h2>
            <p className="mt-5 max-w-sm font-body text-base leading-7 text-ink/65">
              {COUNT_WORDS[bays.length] ?? bays.length} {bays.length === 1 ? "movement is" : "movements are"} on the wall today,
              hung in the order they happened.
            </p>
            <LinkButton
              href="/movements"
              className="mt-7 min-h-11 text-ink focus-visible:ring-offset-gesso"
            >
              See all movements
            </LinkButton>
          </div>

          {bays.map(({ movement, artworkCount, works }) => (
            <article key={movement.id} className="flex shrink-0 flex-col justify-between lg:pb-10">
              <ul className="flex items-start gap-8 max-lg:border-t max-lg:border-ink/20 lg:gap-14">
                {works.map((work, i) => {
                  const image = work.images.find((item) => item.isPrimary) ?? work.images[0];
                  const ratio = image ? image.width / image.height : 4 / 5;
                  const hang = HANGS[i % HANGS.length];
                  return (
                    <li key={work.id} data-hang className={cn("origin-top", hang.art)}>
                      <Link
                        href={`/artworks/${encodeURIComponent(work.slug)}`}
                        aria-label={`View ${labelText(work).title}`}
                        className="block min-w-[14rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt focus-visible:ring-offset-4 focus-visible:ring-offset-gesso"
                      >
                        <div style={{ width: `min(74vw, calc(var(--art-h) * ${ratio}))` }}>
                          <div aria-hidden className={cn("mx-auto flex w-1/2 justify-between", hang.wire)}>
                            <span className="w-px bg-ink/30" />
                            <span className="w-px bg-ink/30" />
                          </div>
                          <ArtworkImage artwork={work} className="w-full border border-ink/15 transition-colors duration-500 hover:border-gilt" />
                        </div>
                        <Placard artwork={work} className="mt-4 max-w-[18rem]" />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <Link
                href={`/movements/${movement.slug}`}
                className="group mt-10 block w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt focus-visible:ring-offset-4 focus-visible:ring-offset-gesso lg:mt-4"
              >
                <h3 className="font-display text-[clamp(2rem,6.4vh,4rem)] font-medium leading-none tracking-[-0.02em] underline decoration-transparent decoration-1 underline-offset-8 transition-colors duration-500 group-hover:decoration-gilt">
                  {movement.name}
                </h3>
                <p className="mt-3 max-w-md font-body text-sm leading-6 text-ink/65">
                  {movement.era}. {movement.summary} {artworkCount} {artworkCount === 1 ? "work" : "works"}.
                </p>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
