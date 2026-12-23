---
name: art-gallery-website
description: >
  Full project context for a cinematic art & painting gallery website — a curated
  marketplace where collectors browse and buy original artworks, artists upload and
  sell work, and visitors explore art through movements (Renaissance → Bronze).
  Built on Next.js App Router + TypeScript + Tailwind + shadcn/ui + Neon Postgres, with a
  layered motion system (CSS → Motion → GSAP → optional Three.js/WebGL). Use this skill
  whenever working on the gallery in any way: building or styling pages and components,
  the cinematic scroll-driven exhibition, the artwork viewer / museum-label pattern,
  movement ("art classes") pages, artist profiles, the shop/enquire/sell flows, Neon
  schema/queries, Neon Auth, the media pipeline, or deployment. Trigger even without a project
  name — any mention of the painting gallery, art marketplace, movement/class pages,
  the cinematic exhibition, museum-label metadata, or Artwork/Artist/Movement entities
  qualifies. Reference this before generating any code so palette, type, entities and
  conventions stay consistent.
---

# Art & Painting Gallery — Cinematic Marketplace

A gallery-grade website that brings artists and collectors together around **original
artworks**. Three product surfaces share one design language:

1. **The gallery / shop** — browse and buy original paintings, sculpture, bronze and carving; each work has a museum-quality detail page.
2. **Movements ("art classes")** — thirteen movement pages that explain and curate art by period and idea; they double as the education/discovery layer.
3. **Sell & archive** — artists submit work to sell; sold and past works live on in a permanent archive.

**The thesis:** competitors show art as e-commerce *cards*; this site shows art as
*art*. It wins on **atmosphere and findability** — the browsing experience should feel
like walking a spotlit museum, while the metadata reads like a wall placard.

Keep three principles in view on every screen:

1. **The artwork is the hero.** Chrome recedes; the image dominates; colour lives almost entirely inside the artwork itself.
2. **The museum label is the unit of trust.** Artist · title · year · medium · dimensions · price/POA, set like a gallery placard — consistent everywhere a work appears.
3. **Motion has a purpose or it's cut.** Slow, cinematic, restrained. Never bounce, never flashy. Everything respects `prefers-reduced-motion`.

---

## Stack (locked)

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 14+ (App Router) | Server Components by default |
| Language | TypeScript (strict) | |
| Styling | Tailwind CSS v3 + shadcn/ui (Radix) | Filters, dialogs, sheets, tabs |
| Smooth scroll | **Lenis** | The base layer that makes the whole site feel cinematic |
| Motion (primary) | **Motion / Framer Motion** | Page + section reveals, text, modals, gallery hover |
| Motion (choreography) | **GSAP + ScrollTrigger** | Pinned sections, horizontal exhibition, scroll-driven camera. **Signature moments only.** |
| Motion (3D) | **Three.js + React Three Fiber + Drei** | **Optional, lazy-loaded.** Framed-painting scene, one hero moment. Never the whole site. |
| Data | **Neon (serverless Postgres)** | System of record — catalogue, enquiries, sell submissions. `@neondatabase/serverless` HTTP driver via `lib/db.ts` |
| Auth | **Neon Auth (Managed Better Auth)** | `/admin/*` sign-in. Called directly over its REST API in `lib/auth/server.ts` — the `@neondatabase/auth` SDK requires Next.js 16+, and this app is on 14 |
| Media | **Neon Postgres (`images` table, bytea)** | Hi-res artwork stored as raw bytes in the same database as everything else — no separate object-storage service. Uploaded via `app/api/media/upload`, served via `app/api/images/[id]`, through `next/image`'s built-in optimizer |
| Payments | Stripe (intl) + Paystack/Flutterwave (NG) + Tap/MyFatoorah (GCC) | Behind a single `PaymentProvider` seam |
| Email | Resend | Enquiry, purchase, sell-submission notifications |
| Search | Postgres FTS + `pg_trgm` (launch) → Meilisearch/Typesense (scale) | Title, artist, movement, medium |
| Hosting / CI | Vercel + GitHub Actions | Lint · typecheck · build green from commit one |

**Money is never a float.** Store integer minor units + a per-currency exponent
(`NGN=2`, `USD=2`, `KWD=3`, `JPY=0`); format at the edge only. A work with no fixed
price is `price = null` and renders as **"Price on request."**

**3D is a progressive enhancement, not a dependency.** The site is fully usable, fast
and beautiful with zero WebGL. Load R3F/Drei only for the signature framed-painting
scene, `dynamic(() => …, { ssr: false })`, gated behind reduced-motion **and** a
capability check. If it can't load, the static hero image is the fallback.

---

## Design system — "The edge" (public site)

In a gallery store, paintings stand in racks and you see only their edges until you pull one out.
Visitors meet work by the edge first; then it turns to face them and the wall is repainted to that
work's movement colour. **This is the one bold device. Everything around it stays quiet.**

**Scope.** `components/common/SiteTheme.tsx` puts `.site` on every public route and `app/edge.css`
is scoped to it. `/admin/*` keeps the original ink/gesso/gilt tokens with Playfair + Inter (`:root`
in `app/globals.css`). `ink`, `gesso`, `ash`, `gilt` and `line` are CSS variables, so the same
utility classes resolve correctly in both.

**House rules:** flat paint only. No shadows, gradients, glass, grain or rounded corners. Sentence
case everywhere: no all-caps, no letter-spaced labels, no small label above a heading, no arrows as
decoration. Never crop a work outside thumbnails.

| Token | Value | Role |
|---|---|---|
| plaster (`gesso`) | `#E8EBEA` | Reading surface |
| graphite (`ink`) | `#1B2226` | Text on plaster |
| chalk | `#F7F9F8` | Text on dark walls |
| verdigris | `#17443D` | House wall, primary buttons |
| brass (`gilt`) | `#C9A24B` | Focus rings and hover only |

Movement wall colours and their text ink live in `lib/walls.ts`, keyed by movement slug; unknown
slugs fall back to verdigris. Keep contrast at 4.5:1 or better when adding one. A page that opens
on a painted wall sets `data-wall="chalk|graphite"` so the header floats over it in the right ink.

**Type.** Archivo (variable width axis) for display and UI: movement and artist names sit narrow,
then open to full width. Newsreader for reading text, and in italic for artwork titles.

**Components** (`components/edge/`)
- `EdgeRow` — the turning rack: home hero, "Next in the rack", artist works. Geometry in `lib/edge.ts`.
- `Elevation` — a wall drawn to scale beside a 165 cm person. Needs `cm`, parsed from the free-text
  `dimensions` by `lib/hang.ts`. Works with no readable size fall back to the `ArtworkCard` grid.
- `MovementRows`, `RoomTitle`, `LookCloser`, `EnquirySheet` (posts to `/api/enquiry`).
- Server pages map `Artwork` to `HungWork` with `hangAll()` before passing data to these.

**Motion.** Only one unprompted movement: the first canvas turning on load. Everything else answers
the visitor. Under `prefers-reduced-motion` canvases swap without rotating.

---

## Data model

Taxonomy is the backbone. Model it before building UI.

| Entity | Purpose | Key fields |
|---|---|---|
| **Artist** | A maker with a public profile | name, slug, portrait, statement, bio, links(jsonb), status(active\|archived) |
| **Movement** | The "art classes" taxonomy (see seed) | name, slug, era, summary, blurb, hero_image, sort |
| **Medium** | Painting, sculpture, bronze, carving… | name, slug (may pair with a Movement) |
| **Artwork** | A single original work | title, slug, artist→, movement→, medium→, year, dimensions(text), materials, description/story, price(bigint minor units, nullable=POA), currency, edition, status(available\|reserved\|sold), images[], featured(bool) |
| **Exhibition / Collection** | A curated, scroll-driven set | title, slug, curator_note, artwork_ids[], hero_image, published_at |
| **Enquiry / Order** | Purchase or POA enquiry | type(purchase\|enquiry\|sell), artwork→ (nullable for sell), name, email, message, offer(minor units, nullable), attachments[], status |
| **SellSubmission** | Artist-submitted work to list | artist name/email, title, movement, medium, dimensions, asking price, images[], status(pending\|accepted\|declined) |
| **Post** | Blog / journal / archive writing | title, slug, cover, body(mdx/portable text), published_at, tags[] |

`Artwork.images[]` shape: `{ path, alt, isPrimary, width, height }` (`path` is
`/api/images/{id}`, this app's own serving route; keep `width/height` to prevent layout
shift). One `isPrimary: true`.

Use Postgres: `bigint` for money; `jsonb` for artist links and flexible metadata;
`pg_trgm` GIN index on `artworks.title` for fuzzy search. Access control lives in the
app layer, not RLS: public pages only ever call the read functions in `lib/data.ts`;
writes go through `/admin/*` server actions gated by `requireAdmin()`
(`lib/admin-auth.ts`), which checks the signed-in Neon Auth user's `role = 'admin'`.

### Movement seed ("Art Classes")

Thirteen movements power `/movements` and every filter. Reworded, extend the blurbs
into full essays on each movement page.

| # | Movement | slug | One-line |
|---|---|---|---|
| 1 | Renaissance | `renaissance` | Realism, proportion and the study of human anatomy. |
| 2 | Baroque | `baroque` | Drama, rich detail and emotional movement. |
| 3 | Rococo | `rococo` | Light, elegant, ornamental and decorative. |
| 4 | Impressionism | `impressionism` | Fleeting light and everyday scenes in open brushwork. |
| 5 | Post-Impressionism | `post-impressionism` | Personal expression, symbolism and structured form. |
| 6 | Expressionism | `expressionism` | Raw feeling through bold colour and distortion. |
| 7 | Cubism | `cubism` | Geometric form and simultaneous viewpoints. |
| 8 | Surrealism | `surrealism` | Dream logic and unexpected juxtaposition. |
| 9 | Abstract Art | `abstract-art` | Non-representational form — colour and shape first. |
| 10 | Contemporary Art | `contemporary-art` | Present-day practice across many media and ideas. |
| 11 | Sculpture | `sculpture` | Three-dimensional work in varied materials. |
| 12 | Woodwork / Carving | `woodwork` | Traditional carving and woodworking craft. |
| 13 | Bronze | `bronze` | Bronze casting and patination. |

---

## Media pipeline (Neon Postgres → next/image)

The site lives or dies on image quality. Fine art must render crisp, colour-true and fast.

- **Upload:** `ImageUploadField` sends the raw file to `app/api/media/upload`, which checks the admin session, then inserts the bytes into the `images` table (`id uuid`, `data bytea`, `content_type`, `width`, `height`) via `lib/db.ts`'s `sql`. File bytes pass through our own server (no signed client-token handoff to a third party).
- **Deliver:** the upload route returns the new row's `id`; `Artwork.images[].path` and `Movement.heroImage` store `/api/images/{id}` — a route on this same app, not an absolute external URL. `app/api/images/[id]/route.ts` streams the bytes back with an immutable long-lived `Cache-Control` header (rows are never updated in place — a re-upload creates a new row/id). No `images.remotePatterns` needed in `next.config.mjs` since these are same-origin; Next's built-in Image Optimization API still handles `webp`/`avif` variants on top. `priority` only on the hero/LCP work; everything below the fold lazy-loads.
- **Colour fidelity:** never JPEG-crush originals; keep quality high on detail/zoom views — collectors judge on colour and surface. Preserve aspect ratio; no forced crops on the detail page (crops are fine for grid thumbs).
- **Zoom:** pinch/scroll zoom on the detail page (`react-medium-image-zoom` or a lightbox) so buyers can inspect brushwork — not yet built.
- **Trade-off, deliberate:** storing bytes in Postgres means every image byte is served from this app's single Neon region rather than a CDN edge, and the database grows with every upload. Chosen over Vercel Blob specifically to keep the whole stack on one connection string — no second service with its own token/env-var to misconfigure. Move to Cloudinary/imgproxy/S3 behind the same "store a path, serve via a route" convention if this ever becomes a bottleneck.

---

## Search & filtering

- **Launch:** Postgres FTS + `pg_trgm` `ILIKE` across title, artist, materials. Facets (movement, medium, availability, price band) are indexed columns → fast `WHERE`.
- **UX:** a facet rail on `/gallery` using shadcn `Accordion`/`Checkbox`; URL-synced filters (`?movement=impressionism&status=available`) — shareable + SEO-friendly. Sort by newest / price / artist.
- **Scale:** Meilisearch/Typesense for typo-tolerance as the catalogue grows.

---

## Routes

```
/                              Home — cinematic exhibition, featured works, movements, artists
/gallery                       Shop/browse all artworks (facet rail, URL-synced filters)
/artworks/[slug]               Artwork detail — museum label, story, zoom/3D, buy/enquire
/movements                     The "art classes" index (13 movements)
/movements/[slug]              Movement essay + curated works in that movement
/artists  /artists/[slug]      Artist index + profile (statement, works)
/exhibitions/[slug]            Scroll-driven curated exhibition
/archive                       Past & sold works (permanent record)
/sell                          Submit artwork to sell (reuses media pipeline)
/blog  /blog/[slug]            Journal
/about  /contact
/admin/*                       Neon Auth-gated (role=admin): artwork/artist/movement CRUD, media, enquiries, submissions
```

## Folder structure

```
app/
├── (site)/            layout, page (exhibition), gallery, artworks, movements, artists,
│                      exhibitions, archive, sell, blog, about, contact, loading.tsx, error.tsx
├── admin/             login (Neon Auth sign-in), (protected)/ — artworks, artists, movements, mediums, enquiries, submissions
└── api/               auth is called directly from server code (no proxy route — see lib/auth/server.ts); media/upload, images/[id], enquiry, sell-submit, checkout, revalidate
components/
├── ui/                shadcn primitives + Button/LinkButton (buttonClass) — the one CTA style, never inline the border-gilt classes again
├── admin/             AdminNav, ArtworkForm, ArtistForm, MovementForm, MediumForm, ImageUploadField (Neon `images` table), DeleteButton, StatusSelect
├── common/            Header (active link + mobile drawer), Footer, EmptyState, RouteError, Search, CustomCursor, Grain
├── art/               ArtworkCard, Placard, Gallery, Zoom, FacetRail, StatusChip
├── exhibition/        FeaturedCanvas, PaintingScene, ExhibitionScroll
└── motion/            Reveal, TextReveal, LenisProvider, Stagger (StaggerGroup/StaggerItem — grid/list reveal)
lib/                   db.ts (Neon client), data.ts (all reads + enquiry/submission writes), auth/server.ts (Neon Auth REST client), admin-auth.ts (requireAdmin), fonts.ts, money.ts, search.ts, payments.ts, utils.ts (cn, slugify, fieldClass, fieldLabelClass)
types/                 index.ts (Artwork, Artist, Movement, Exhibition, Enquiry…)
```

---

## Key flows

- **Buy / enquire:** priced works → checkout via `PaymentProvider` (Stripe/Paystack/Tap by region). POA works → enquiry form (Neon insert + Resend). Prefill artwork ref; on sale, flip status → `reserved`/`sold`.
- **Sell artwork:** public `SellSubmission` form (title, movement, medium, dimensions, asking price, images) → Storage upload + insert + Resend to admin. Admin accepts → becomes an Artwork.
- **Archive:** sold works stay live, marked `sold`, and flow into `/archive` — provenance + a trust signal, never deleted (append-only spirit).
- **Movement page:** essay (`lede` + body) + a curated, filterable grid of works in that movement — this is the "class."

---

## Conventions

- Server Components by default; `"use client"` only for state/effects/handlers/Motion/GSAP/R3F, pushed as low as possible.
- `cn()` (clsx + tailwind-merge) for all className merges; no inline styles except Motion `style`.
- Money through `lib/money.ts` (parse, add, format by currency exponent) — never raw arithmetic on prices in components.
- Every data route gets `loading.tsx`; every route group gets `error.tsx` (rendering shared `components/common/RouteError.tsx` with a route-specific message — never re-inline the markup).
- CTAs on edge pages (`main.be`) use the `.button` class; elsewhere use `Button`/`LinkButton` from `components/ui/button.tsx`. Every form field uses `lib/utils.ts`'s `fieldClass`/`fieldLabelClass`.
- Every page header (h1 + lede) wraps in `<Reveal>`; every card grid or list wraps in `<StaggerGroup>`/`<StaggerItem>` (`components/motion/Stagger.tsx`) so results reveal in a gentle stagger, not a hard pop-in.
- Every "no results" case renders `components/common/EmptyState.tsx` (heading + explanation + optional action) — never a bare line of text.
- `generateMetadata()` on every public page; per-artwork OG images + sitemap for SEO. Art is shared on social — OG images matter.
- Accessibility floor: visible keyboard focus, `useReducedMotion()` honoured, Radix a11y, alt text required on every artwork image, custom cursor never traps interaction.
- Performance floor: 60fps target; lazy-load 3D and below-fold media; GPU-friendly transforms only (`transform`/`opacity`, never animate layout); Lighthouse CI in the pipeline.
- Conventional commits; CI (lint + typecheck + build) green before merge; `.env.example` committed, secrets never.
- Deliver production-ready code that can be committed immediately.

## Build order

1. Repo + Next.js + Tailwind + fonts + tokens + Lenis provider + Grain; GitHub Actions + Vercel from commit one.
2. Neon schema + movement seed (13) + typed data-access layer (`lib/data.ts`).
3. Media pipeline (Storage + `next/image` loader) wired end-to-end before listing UI.
4. `Placard` + `ArtworkCard` + gallery list/detail + facet search (Postgres FTS).
5. Movement pages (essays + curated grids) — the "classes."
6. Cinematic exhibition home (Lenis + GSAP), then the optional 3D featured hero + shader transition.
7. Buy / enquire / sell flows (payments + Resend); artist profiles; archive.
8. Admin CRUD + auth (Neon Auth, `requireAdmin`). Polish: OG images, sitemap, Lighthouse CI, analytics.
