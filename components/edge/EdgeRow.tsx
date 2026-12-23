"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { HOUSE_WALL, inkHex } from '@/lib/walls'
import type { HungWork } from '@/lib/hang'
import { angleFor, PERSPECTIVE, sideWidth } from '@/lib/edge'

interface Props { works: HungWork[]; initialSlug?: string; hero?: boolean; heading: ReactNode }

/** A rack of canvases seen side-on. One at a time turns to face you, and the wall is repainted for it. */
export function EdgeRow({ works, initialSlug, hero = false, heading }: Props) {
  const reduced = useReducedMotion()
  const router = useRouter()
  const rack = useRef<HTMLDivElement>(null)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const intent = useRef<number | undefined>(undefined)
  const [box, setBox] = useState({ w: 0, h: 0, vw: 0, vh: 0 })
  const start = Math.max(0, works.findIndex(w => w.slug === initialSlug))
  const [active, setActive] = useState<number | null>(null)

  useLayoutEffect(() => {
    const el = rack.current!
    const read = () => setBox({ w: el.clientWidth, h: el.clientHeight, vw: innerWidth, vh: innerHeight })
    read()
    const ro = new ResizeObserver(read); ro.observe(el)
    return () => ro.disconnect()
  }, [])
  // The one moment of unprompted motion: everything starts side-on, then the first canvas turns.
  useEffect(() => { const t = setTimeout(() => setActive(start), 450); return () => clearTimeout(t) }, [start])

  const stacked = box.vw > 0 && box.vw <= 700
  const n = works.length
  const gap = stacked ? 6 : 10
  const thickness = stacked ? 6 : 9
  const labelRoom = stacked ? 118 : 0
  const minSlot = stacked ? 44 : box.vw < 1100 ? 36 : 52

  const maxOpenW = Math.max(120, stacked ? box.w : box.w - (n - 1) * (minSlot + gap))
  const sizes = works.map(w => {
    const ratio = w.image.ratio
    const maxH = stacked ? box.vh * 0.62 : box.h
    const width = Math.min(maxOpenW, maxH * ratio)
    return { width, height: width / ratio }
  })
  const openLen = active === null ? 0 : stacked ? sizes[active].height : sizes[active].width
  const total = stacked ? 0 : box.w
  const slot = stacked ? minSlot : Math.min(340, active === null ? (total - (n - 1) * gap) / n : (total - openLen - (n - 1) * gap) / Math.max(1, n - 1))

  let cursor = 0
  const placed = works.map((_, i) => {
    const open = i === active
    const size = sizes[i]
    const length = stacked ? size.height : size.width
    const angle = open || !box.w ? 0 : angleFor(slot, length, thickness)
    const room = open ? length : slot
    const at = cursor + (open ? 0 : sideWidth(thickness, angle))
    const from = cursor
    cursor += room + gap + (open ? labelRoom : 0)
    return { open, angle, at, from, room, size }
  })
  const stackHeight = cursor

  const work = active === null ? undefined : works[active]
  const wall = work?.wall ?? HOUSE_WALL
  const spring = reduced ? { duration: 0 } : { type: 'spring' as const, duration: 0.95, bounce: 0 }
  const go = (i: number, focus = false) => {
    const next = (i + n) % n
    clearTimeout(intent.current); setActive(next)
    if (focus) buttons.current[next]?.focus({ preventScroll: true })
  }

  const label = work && (
    <motion.div className="edge-label" key={work.slug} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35, delay: reduced ? 0 : 0.25 }}
      style={stacked ? { position: 'absolute', top: (placed[active!]?.at ?? 0) + openLen + 12, left: 0, right: 0 } : undefined}>
      <p className="edge-name">{work.artist}</p>
      <p className="work-title">{work.title}, {work.year}</p>
      <p className="edge-meta">{[work.materials, work.dimensions].filter(Boolean).join(', ')}</p>
      <Link href={`/artworks/${work.slug}`} className="text-link">View this work</Link>
    </motion.div>
  )

  return (
    <motion.section data-wall={hero ? wall.ink : undefined} style={{ backgroundColor: HOUSE_WALL.colour, color: inkHex(HOUSE_WALL.ink) }} className={`edge ${hero ? 'edge-hero' : ''}`} initial={false}
      animate={{ backgroundColor: wall.colour, color: inkHex(wall.ink) }} transition={{ duration: reduced ? 0.15 : 0.8 }}>
      <div className="edge-heading">{heading}</div>
      <div ref={rack} className="edge-rack" style={stacked ? { height: stackHeight } : undefined} onPointerLeave={() => clearTimeout(intent.current)}>
        {box.w > 0 && placed.map((p, i) => {
          const item = works[i]
          return (
            <motion.button key={item.slug} type="button" ref={el => { buttons.current[i] = el }} className="canvas-slot"
              aria-label={`${item.title} by ${item.artist}`} aria-pressed={p.open}
              style={stacked ? { left: 0, width: box.w, height: p.room, zIndex: p.open ? 2 : 1 } : { bottom: 0, width: p.room, height: p.size.height, zIndex: p.open ? 2 : 1 }}
              initial={false} animate={stacked ? { y: p.from } : { x: p.from }} transition={spring}
              onClick={() => (p.open ? router.push(`/artworks/${item.slug}`) : go(i))}
              onPointerMove={e => {
                // Only a moving mouse opens a canvas, never a canvas sliding under a resting one.
                if (e.pointerType !== 'mouse' || p.open || (!e.movementX && !e.movementY)) return
                clearTimeout(intent.current); intent.current = window.setTimeout(() => setActive(i), 110)
              }}
              onKeyDown={e => {
                const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
                if (d) { e.preventDefault(); go(i + d, true) }
              }}>
              <motion.span className="canvas" initial={false}
                style={{ width: p.size.width, height: p.size.height, transformPerspective: PERSPECTIVE, originX: stacked ? 0.5 : 0, originY: stacked ? 0 : 1, left: stacked ? (box.w - p.size.width) / 2 : 0, transformStyle: 'preserve-3d' }}
                animate={stacked ? { rotateX: -p.angle, y: p.at - p.from } : { rotateY: p.angle, x: p.at - p.from }} transition={spring}>
                <span className={stacked ? 'canvas-top' : 'canvas-side'} style={stacked ? { height: thickness } : { width: thickness }} />
                <Image src={item.image.src} alt="" fill sizes="60vw" draggable={false} priority={hero && i === start} loading={hero && i === start ? undefined : "eager"} />
                <motion.span className="canvas-shade" initial={false} animate={{ opacity: p.open ? 0 : 0.18 }} transition={spring} />
              </motion.span>
            </motion.button>
          )
        })}
        {stacked && label}
      </div>
      {!stacked && <div className="edge-foot" aria-live="polite">{label}</div>}
    </motion.section>
  )
}
