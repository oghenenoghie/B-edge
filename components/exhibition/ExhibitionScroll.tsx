"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArtworkImage } from "@/components/art/ArtworkImage";
import { Placard } from "@/components/art/Placard";
import type { PaintingScene } from "@/components/exhibition/painting-scene";
import { useLenis } from "@/components/motion/LenisProvider";
import { LinkButton } from "@/components/ui/button";
import { labelText } from "@/lib/label";
import { cn } from "@/lib/utils";
import type { Artwork } from "@/types";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/** Scroll distance given to each work, in viewport heights. */
const SCREENS_PER_WORK = 0.9;
/** Same opening turn as painting-scene.ts, in degrees. */
const OPENING_TURN = -32;
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

function primaryImage(work: Artwork) {
  return work.images.find((image) => image.isPrimary) ?? work.images[0];
}

/** Sculpture and carving are photographed in the round: a picture frame would misdescribe them. */
function isFramable(work: Artwork) {
  return !/bronze|marble|wood|sculpt|stone|carv/i.test(work.medium.slug + " " + work.movement.slug);
}

/** The section's scroll timeline runs one unit per work; each work is settled at n + 0.75. */
function scrollTopFor(section: HTMLElement, index: number, count: number) {
  const top = section.getBoundingClientRect().top + window.scrollY;
  const travel = section.offsetHeight - window.innerHeight;
  return top + (travel * (index + 0.75)) / count;
}

/**
 * The home page's signature: a dark room, one work at a time. The first
 * painting hangs at an angle in half light and turns to face the visitor;
 * after that the light moves along the wall, leaving one work as it reaches
 * the next. Position is tied to scroll, so it runs both ways and never plays
 * by itself. With reduced motion the same works are a plain, unpinned list.
 */
export function ExhibitionScroll({ works }: { works: Artwork[] }) {
  const lenis = useLenis();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<PaintingScene | null>(null);
  const turnRef = useRef(0);
  const [active, setActive] = useState(0);

  const count = works.length;
  const lead = works[0];
  const leadSrc = lead && isFramable(lead) ? primaryImage(lead)?.path : undefined;

  // Scroll choreography.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || count === 0) return;

    const media = gsap.matchMedia(section);
    media.add(MOTION_OK, () => {
      const slides = gsap.utils.toArray<HTMLElement>("[data-slide]");
      const part = (slide: HTMLElement, name: string) => slide.querySelector<HTMLElement>(`[data-${name}]`);

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => {
            const time = self.progress * count;
            setActive(Math.min(count - 1, Math.max(0, Math.floor(time - 0.2))));
          },
        },
      });

      // The lead work turns out of the dark while the introduction gives way to its label.
      const turn = { value: 0 };
      timeline
        .to(turn, {
          value: 1,
          duration: 0.6,
          onUpdate: () => {
            turnRef.current = turn.value;
            sceneRef.current?.setProgress(turn.value);
          },
        }, 0)
        .fromTo(
          part(slides[0], "turn"),
          { rotationY: OPENING_TURN, scale: 0.88, opacity: 0.6, transformPerspective: 1400 },
          { rotationY: 0, scale: 1, opacity: 1, duration: 0.6 },
          0,
        )
        .to(part(slides[0], "intro"), { autoAlpha: 0, y: -32, duration: 0.3 }, 0.06)
        .fromTo(part(slides[0], "label"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.18 }, 0.46);

      slides.slice(1).forEach((slide, i) => {
        const at = i + 1;
        const previous = slides[i];
        timeline
          .set(slide, { visibility: "visible" }, at)
          .to(part(previous, "label"), { autoAlpha: 0, y: -16, duration: 0.14 }, at)
          .fromTo(
            part(previous, "light"),
            { clipPath: "inset(-10% -10% -10% -10%)" },
            { clipPath: "inset(-10% -10% -10% 110%)", duration: 0.34, immediateRender: false },
            at,
          )
          .fromTo(
            part(slide, "light"),
            { clipPath: "inset(-10% 110% -10% -10%)" },
            { clipPath: "inset(-10% -10% -10% -10%)", duration: 0.42 },
            at + 0.08,
          )
          .fromTo(part(slide, "turn"), { scale: 1.1 }, { scale: 1, duration: 0.54 }, at + 0.08)
          .fromTo(part(slide, "label"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.16 }, at + 0.44)
          .set(previous, { visibility: "hidden" }, at + 0.4);
      });

      // Hold the last work for the remainder of its unit.
      timeline.to({}, { duration: 0.001 }, count - 0.001);
    });

    return () => media.revert();
  }, [count]);

  useEffect(() => {
    if (!lenis) return;
    return lenis.on("scroll", ScrollTrigger.update);
  }, [lenis]);

  // The lead work as a real framed canvas. Entirely optional: the flat image
  // underneath already does the same turn, and stays if any of this fails.
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const slot = stage?.querySelector<HTMLElement>("[data-lead-slot]");
    if (!stage || !canvas || !slot || !leadSrc) return;

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!window.matchMedia(MOTION_OK).matches || connection?.saveData) return;

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    async function load(stageEl: HTMLElement, canvasEl: HTMLCanvasElement, slotEl: HTMLElement, src: string) {
      const { createPaintingScene } = await import("@/components/exhibition/painting-scene");
      const scene = await createPaintingScene(canvasEl, src);
      if (cancelled) return scene.dispose();

      const measure = () => {
        // offset* ignores the transforms GSAP has applied, which is what we want here.
        let x = 0;
        let y = 0;
        for (let el: HTMLElement | null = slotEl; el && el !== stageEl; el = el.offsetParent as HTMLElement | null) {
          x += el.offsetLeft;
          y += el.offsetTop;
        }
        scene.resize(
          { width: stageEl.clientWidth, height: stageEl.clientHeight },
          { x, y, width: slotEl.offsetWidth, height: slotEl.offsetHeight },
        );
      };
      const flat = () => {
        delete stageEl.dataset.scene;
      };
      const onPointer = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" || window.scrollY > stageEl.clientHeight * 1.5) return;
        scene.setPointer(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5);
      };

      measure();
      scene.setProgress(turnRef.current);
      sceneRef.current = scene;
      stageEl.dataset.scene = "ready";

      const observer = new ResizeObserver(measure);
      observer.observe(stageEl);
      observer.observe(slotEl);
      window.addEventListener("pointermove", onPointer, { passive: true });
      canvasEl.addEventListener("webglcontextlost", flat);

      cleanup = () => {
        observer.disconnect();
        window.removeEventListener("pointermove", onPointer);
        canvasEl.removeEventListener("webglcontextlost", flat);
        flat();
        sceneRef.current = null;
        scene.dispose();
      };
    }

    // After first paint, so the still image keeps the page's largest-paint slot.
    const timer = window.setTimeout(() => {
      load(stage, canvas, slot, leadSrc).catch(() => {
        // No WebGL, or the image failed: the flat version is already on screen.
      });
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [leadSrc]);

  function goTo(index: number) {
    const section = sectionRef.current;
    if (!section) return;
    const top = scrollTopFor(section, index, count);
    if (lenis) lenis.scrollTo(top);
    else window.scrollTo({ top });
  }

  const introduction = (
    <>
      <h1 className="max-w-[11ch] text-balance font-display text-[clamp(2.5rem,5.6vw,5.5rem)] font-medium leading-[1.02] tracking-[-0.02em]">
        Original art, one work at a time
      </h1>
      <p className="mt-5 max-w-sm font-body text-base leading-7 text-ash max-lg:[@media(max-height:700px)]:hidden lg:mt-7">
        Scroll to walk the room. Every piece is an original, and you can enquire about any that is still available.
      </p>
      <LinkButton href="/gallery" className="mt-6 min-h-11 lg:mt-9">
        View the collection
      </LinkButton>
    </>
  );

  if (!lead) {
    return (
      <section data-exhibition className="flex min-h-[100svh] flex-col justify-center bg-ink px-6 pt-24 text-gesso sm:px-10 lg:px-16">
        {introduction}
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      data-exhibition
      aria-label="Featured works"
      className="relative bg-ink text-gesso motion-reduce:!h-auto"
      style={{ height: `calc(100svh + ${count * SCREENS_PER_WORK * 100}svh)` }}
    >
      <div
        ref={stageRef}
        className="group/stage sticky top-0 h-[100svh] overflow-hidden motion-reduce:static motion-reduce:h-auto motion-reduce:pb-24"
      >
        {works.map((work, i) => {
          const image = primaryImage(work);
          const ratio = image ? image.width / image.height : 4 / 5;
          const artFirst = i % 2 === 1;
          const isLead = i === 0;
          const { title } = labelText(work);

          return (
            <article
              key={work.id}
              data-slide
              aria-label={title}
              className={cn(
                "absolute inset-0 grid grid-rows-[minmax(0,1fr)_auto] gap-7 px-6 pb-20 pt-24 sm:px-10",
                "lg:grid-rows-1 lg:items-center lg:gap-16 lg:px-16 lg:pb-24 lg:pt-28",
                "motion-reduce:static motion-reduce:min-h-[80svh]",
                artFirst ? "lg:grid-cols-[1.35fr_1fr]" : "lg:grid-cols-[1fr_1.35fr]",
                !isLead && "motion-safe:invisible",
              )}
            >
              <div
                data-light
                className={cn("flex min-h-0 items-center justify-center lg:h-full", !artFirst && "lg:order-2")}
              >
                {isLead && leadSrc && (
                  <canvas
                    ref={canvasRef}
                    aria-hidden
                    className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700 group-data-[scene=ready]/stage:opacity-100 motion-reduce:hidden"
                  />
                )}
                {/* A size container, so the picture fits whatever height the text leaves it. */}
                <div className="flex h-full w-full items-center justify-center [container-type:size] motion-reduce:min-h-[44svh] lg:motion-reduce:min-h-[66svh]">
                  <div
                    data-lead-slot={isLead ? "" : undefined}
                    className="[--art-h:min(44svh,92cqh)] lg:[--art-h:min(66svh,100cqh)]"
                    style={{ width: `min(100%, calc(var(--art-h) * ${ratio}))` }}
                  >
                    <div
                      data-turn
                      className={cn(
                        isLead &&
                          "group-data-[scene=ready]/stage:!opacity-0 motion-safe:[transform:perspective(1400px)_rotateY(-32deg)_scale(0.88)] motion-safe:opacity-60",
                      )}
                    >
                      <ArtworkImage artwork={work} className="w-full border border-line" priority={isLead} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="relative grid min-h-[11.5rem] items-end lg:min-h-0 lg:items-center">
                {isLead && (
                  <div data-intro className="col-start-1 row-start-1 motion-reduce:row-start-1">
                    {introduction}
                  </div>
                )}
                <div
                  data-label
                  className={cn(
                    "col-start-1 row-start-1 motion-reduce:visible",
                    isLead && "motion-safe:invisible motion-reduce:row-start-2 motion-reduce:mt-12",
                  )}
                >
                  <Placard artwork={work} tone="dark" className="[&>p:nth-child(2)]:text-2xl lg:[&>p:nth-child(2)]:py-2 lg:[&>p:nth-child(2)]:text-4xl" />
                  <LinkButton
                    href={`/artworks/${encodeURIComponent(work.slug)}`}
                    aria-label={`View ${title}`}
                    className="mt-5 min-h-11 lg:mt-8"
                  >
                    View this work
                  </LinkButton>
                </div>
              </div>
            </article>
          );
        })}

        {count > 1 && (
          <nav aria-label="Featured works" className="absolute inset-x-6 bottom-4 sm:inset-x-10 lg:inset-x-16 motion-reduce:hidden">
            <ol className="flex gap-2">
              {works.map((work, i) => (
                <li key={work.id} className="flex-1 lg:max-w-24">
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`Go to ${labelText(work).title}`}
                    aria-current={active === i ? "true" : undefined}
                    className="group/tick flex h-11 w-full items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt"
                  >
                    <span
                      className={cn(
                        "block h-px w-full transition-colors duration-500",
                        active === i ? "bg-gilt" : "bg-gesso/25 group-hover/tick:bg-gesso/60",
                      )}
                    />
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </div>
    </section>
  );
}
