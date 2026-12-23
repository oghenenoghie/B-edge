"use client";

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import { inkHex, wallFor } from '@/lib/walls'

export type MovementRow = { slug: string; name: string; summary: string; image?: string }

/** Thirteen painted walls. The name is set narrow until you turn to it, then opens to full width. */
export function MovementRows({ movements }: { movements: MovementRow[] }) {
  const [active, setActive] = useState(() => movements.find(m => m.image)?.slug ?? movements[0]?.slug)
  const reduced = useReducedMotion()
  const [narrow, setNarrow] = useState(false)
  useEffect(() => { const q = matchMedia('(max-width: 1000px)'); const f = () => setNarrow(q.matches); f(); q.addEventListener('change', f); return () => q.removeEventListener('change', f) }, [])
  return (
    <ul className="walls">
      {movements.map(m => {
        const open = active === m.slug
        const wall = wallFor(m.slug)
        return (
          <li key={m.slug} className={`wall ${open ? 'is-open' : ''}`} style={{ backgroundColor: wall.colour, color: inkHex(wall.ink) }}
            onPointerMove={e => { if (e.pointerType === 'mouse' && !open) setActive(m.slug) }}>
            <h3><button type="button" aria-expanded={open} onFocus={() => setActive(m.slug)} onClick={() => setActive(m.slug)}>
              <motion.span initial={false} animate={{ fontVariationSettings: `"wdth" ${open ? (m.name.length > 14 ? 92 : 118) * (narrow ? 0.76 : 1) : 64}` }} transition={{ duration: reduced ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}>{m.name}</motion.span>
            </button></h3>
            <div className="wall-more" aria-hidden={!open}><div>
              <p>{m.summary}</p>
              <Link href={`/movements/${m.slug}`} className="text-link">Enter this room</Link>
              {m.image && <Image src={m.image} alt="" width={600} height={400} loading="lazy" />}
            </div></div>
          </li>
        )
      })}
    </ul>
  )
}
