"use client";

import { useRef, useState } from 'react'
import type { HungWork } from '@/lib/hang'

/** The painting fills the band edge to edge. Drag, or use the arrow keys, to move across its surface. */
export function LookCloser({ work }: { work: HungWork }) {
  const [pos, setPos] = useState({ x: 50, y: 40 })
  const last = useRef<{ x: number; y: number } | null>(null)
  const clamp = (v: number) => Math.min(100, Math.max(0, v))
  const move = (dx: number, dy: number) => setPos(p => ({ x: clamp(p.x - dx), y: clamp(p.y - dy) }))
  return (
    <section className="closer">
      <div className="closer-view" role="img" tabIndex={0} aria-label={`Close view of ${work.title}. Use the arrow keys to move.`}
        style={{ backgroundImage: `url("${work.image.src}")`, backgroundSize: `max(135vw, 1150px, ${Math.ceil(110 * work.image.ratio)}svh) auto`, backgroundPosition: `${pos.x}% ${pos.y}%` }}
        onPointerDown={e => { last.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={e => { if (!last.current) return; move((e.clientX - last.current.x) / 9, (e.clientY - last.current.y) / 9); last.current = { x: e.clientX, y: e.clientY } }}
        onPointerUp={() => { last.current = null }} onPointerCancel={() => { last.current = null }}
        onKeyDown={e => { const k = ({ ArrowLeft: [6, 0], ArrowRight: [-6, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] } as Record<string, [number, number]>)[e.key]; if (k) { e.preventDefault(); move(...k) } }} />
      <p>Drag to look across the surface.</p>
    </section>
  )
}
