"use client";

import { useEffect, useRef } from "react";
import { LinkButton } from "@/components/ui/button";

// Temporary source: confirm usage rights and move to storage we control before
// launch. 1920x1080, 10.04s, 241 frames, all-intra: every frame is a keyframe,
// so a scroll scrub can land on an exact frame instantly.
const VIDEO_URL =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/45567745-d826-44a2-a5ce-7ef670944e60.mp4";
/** Approximate file size, used when the server sends no content-length. */
const VIDEO_BYTES = 11e6;
/** Give up buffering after this long and stream the file instead. */
const BUFFER_TIMEOUT_MS = 15000;

const PANELS = [
  {
    eyebrow: "B-Edge Artworks",
    title: "Original paintings, sculpture and bronze.",
    body: "Browse the collection, read the story behind each work, and enquire with us directly.",
    href: "/gallery",
    cta: "View the gallery",
  },
  {
    eyebrow: "Movements",
    title: "Thirteen ways of seeing.",
    body: "From Renaissance to Bronze, learn what shaped each movement and see the works that belong to it.",
    href: "/movements",
    cta: "Explore movements",
  },
  {
    eyebrow: "For artists",
    title: "Bring us your work.",
    body: "Send the title, medium, dimensions and story. Our team reviews it for the collection.",
    href: "/sell",
    cta: "Submit your work",
  },
];

// Each panel's slice of the hero's scroll: [fadeInStart, fadeInEnd, fadeOutStart,
// fadeOutEnd]. The gaps between panels are deliberate dead zones, video only, so
// two panels are never readable at once. The last one never fades: it scrolls away
// with the hero.
const CUES = [
  [0, 0, 0.15, 0.23],
  [0.35, 0.43, 0.57, 0.65],
  [0.77, 0.85, 1.1, 1.2],
];
/** Pixels of counter-scroll travel per panel. */
const DRIFT = 22;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const ramp = (p: number, a: number, b: number) =>
  b <= a ? (p >= b ? 1 : 0) : smooth(clamp((p - a) / (b - a), 0, 1));

/**
 * Home hero: scrolling through this tall section scrubs a pinned video frame by
 * frame while three text panels cross-fade over it. Under reduced motion it is a
 * single still screen showing the first panel, and the video is never fetched.
 */
export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const clipRef = useRef<HTMLVideoElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const clip = clipRef.current;
    const loader = loaderRef.current;
    if (!section || !stage || !clip || !loader) return;

    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop = query.matches ? undefined : run(section, stage, clip, loader, panelRefs.current);
    const onChange = () => {
      stop?.();
      stop = query.matches ? undefined : run(section, stage, clip, loader, panelRefs.current);
    };
    query.addEventListener("change", onChange);
    return () => {
      query.removeEventListener("change", onChange);
      stop?.();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="home-hero"
      aria-label="Introduction"
      className="relative h-[560vh] min-h-[3200px] bg-gesso text-ink motion-reduce:h-[100svh] motion-reduce:min-h-[600px]"
    >
      <div ref={stageRef} className="sticky top-0 h-[100lvh] overflow-hidden motion-reduce:h-full">
        <video
          ref={clipRef}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          tabIndex={-1}
          aria-hidden
          className="absolute inset-0 h-full w-full scale-[1.02] object-cover opacity-0 transition-opacity duration-700 motion-reduce:hidden"
        />
        {/* A light wash keeps ink type legible; heavier at the top, under the header. */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gesso/40 bg-[linear-gradient(to_bottom,rgba(244,241,234,0.7)_0%,rgba(244,241,234,0.15)_22%,rgba(244,241,234,0.15)_78%,rgba(244,241,234,0.6)_100%)] motion-reduce:hidden md:bg-gesso/25"
        />

        <div className="absolute inset-x-0 top-0 h-[100svh]">
          {PANELS.map((panel, i) => {
            const Title = i === 0 ? "h1" : "h2";
            return (
              <div
                key={panel.href}
                ref={(el) => {
                  panelRefs.current[i] = el;
                }}
                className={
                  "absolute inset-0 flex flex-col items-center justify-center px-6 pb-20 pt-24 text-center will-change-[opacity,transform] [@media(max-height:520px)]:pb-8 [@media(max-height:520px)]:pt-20" +
                  (i === 0 ? "" : " invisible opacity-0")
                }
              >
                <p className="font-body text-label uppercase text-ink/80">{panel.eyebrow}</p>
                <Title className="mt-6 max-w-[15ch] text-balance font-display text-[clamp(2.25rem,6.4vw,6rem)] font-medium leading-[1.02] tracking-[-0.025em] [@media(max-height:520px)]:mt-3 [@media(max-height:520px)]:max-w-none [@media(max-height:520px)]:text-[clamp(1.75rem,8vh,2.75rem)]">
                  {panel.title}
                </Title>
                <p className="mt-6 max-w-[44ch] text-pretty font-body text-base leading-7 text-ink/90 sm:text-lg sm:leading-8 [@media(max-height:520px)]:mt-3">
                  {panel.body}
                </p>
                <LinkButton
                  href={panel.href}
                  variant="solid"
                  className="mt-9 min-h-12 whitespace-nowrap [@media(max-height:520px)]:mt-4 [@media(max-height:520px)]:min-h-11"
                >
                  {panel.cta}
                </LinkButton>
              </div>
            );
          })}

          <div
            ref={loaderRef}
            aria-hidden
            className="absolute bottom-8 left-1/2 h-px w-36 -translate-x-1/2 overflow-hidden bg-ink/15 transition-opacity duration-700 motion-reduce:hidden"
          >
            <span className="block h-full origin-left scale-x-0 bg-ink" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Starts the scrub and returns a function that undoes everything it set up. */
function run(
  section: HTMLElement,
  stage: HTMLElement,
  clip: HTMLVideoElement,
  loader: HTMLElement,
  panels: (HTMLDivElement | null)[],
) {
  const events = new AbortController();
  const { signal } = events;
  const bar = loader.firstElementChild as HTMLElement;

  let progress = 0;
  let painted = -1;
  let seekTo = 0;
  let seekAt = 0;
  let duration = 0;
  let attached = false;
  let blobUrl = "";
  let raf = 0;

  function readScroll() {
    const max = section.offsetHeight - stage.offsetHeight;
    progress = max > 0 ? clamp(-section.getBoundingClientRect().top / max, 0, 1) : 0;
    if (duration) seekTo = progress * duration;
  }

  function paint() {
    if (progress === painted) return;
    painted = progress;
    panels.forEach((el, i) => {
      if (!el) return;
      const c = CUES[i];
      const enter = ramp(progress, c[0], c[1]);
      const leave = ramp(progress, c[2], c[3]);
      const o = enter * (1 - leave);
      el.style.opacity = String(o);
      el.style.transform = `translate3d(0,${(1 - enter - leave) * DRIFT}px,0)`;
      el.style.pointerEvents = o > 0.6 ? "auto" : "none";
      // Keeps the links of unseen panels out of the tab order.
      el.style.visibility = o > 0.01 ? "visible" : "hidden";
    });
  }

  function frame() {
    const gap = seekTo - seekAt;
    if (duration && Math.abs(gap) > 0.0008) {
      // Easing toward the scroll target, not snapping, is what makes the scrub smooth.
      seekAt += gap * 0.115;
      if (clip.readyState >= 2 && !clip.seeking) clip.currentTime = seekAt;
    }
    paint();
    raf = requestAnimationFrame(frame);
  }

  function setLoaded(fraction: number) {
    bar.style.transform = `scaleX(${fraction})`;
  }

  function attach(src: string) {
    if (attached || signal.aborted) return;
    attached = true;
    clip.src = src;
    clip.load();
  }

  clip.addEventListener(
    "loadedmetadata",
    () => {
      duration = clip.duration || 0;
      readScroll();
      seekAt = seekTo;
      clip.currentTime = seekAt;
    },
    { signal },
  );
  clip.addEventListener(
    "loadeddata",
    () => {
      clip.style.opacity = "1";
      loader.style.opacity = "0";
    },
    { signal },
  );
  // Without a video the panels still work over the plain gesso ground.
  clip.addEventListener("error", () => (loader.style.opacity = "0"), { signal });

  // Buffer the whole file as a blob first: seeking inside a blob is near instant,
  // while range requests over the network turn the scrub into a slideshow.
  const download = new AbortController();
  const bail = window.setTimeout(() => download.abort(), BUFFER_TIMEOUT_MS);
  signal.addEventListener("abort", () => download.abort());

  async function preload() {
    try {
      const res = await fetch(VIDEO_URL, { signal: download.signal });
      if (!res.ok || !res.body) throw new Error(`Hero video: ${res.status}`);
      const total = Number(res.headers.get("content-length")) || 0;
      const reader = res.body.getReader();
      const chunks: BlobPart[] = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        got += value.length;
        setLoaded(total ? Math.min(got / total, 1) : Math.min(got / VIDEO_BYTES, 0.95));
      }
      if (signal.aborted) return;
      blobUrl = URL.createObjectURL(new Blob(chunks, { type: "video/mp4" }));
      attach(blobUrl);
    } catch {
      // CORS failure, timeout or offline: stream it directly instead.
      attach(VIDEO_URL);
    } finally {
      window.clearTimeout(bail);
    }
  }

  // iOS will not paint a frame from a video that has never been played, so play it
  // once on the first interaction after it has loaded, and pause straight away.
  const gestures = ["touchstart", "pointerdown", "wheel", "keydown"];
  const unlocked = new AbortController();
  signal.addEventListener("abort", () => unlocked.abort());
  function unlock() {
    if (!attached) return;
    unlocked.abort();
    clip
      .play()
      .then(() => clip.pause())
      .catch(() => {});
  }
  gestures.forEach((name) =>
    window.addEventListener(name, unlock, { passive: true, signal: unlocked.signal }),
  );

  window.addEventListener("scroll", readScroll, { passive: true, signal });
  window.addEventListener("resize", readScroll, { signal });

  readScroll();
  void preload();
  raf = requestAnimationFrame(frame);

  return () => {
    events.abort();
    cancelAnimationFrame(raf);
    window.clearTimeout(bail);
    clip.removeAttribute("src");
    clip.load();
    clip.style.opacity = "";
    loader.style.opacity = "";
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    panels.forEach((el) => el?.removeAttribute("style"));
  };
}
