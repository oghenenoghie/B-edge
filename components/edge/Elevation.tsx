import type { CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import type { HungWork } from '@/lib/hang'

export type SizedWork = HungWork & { cm: NonNullable<HungWork['cm']> }
export const isSized = (work: HungWork): work is SizedWork => work.cm !== null

/** An elevation drawing of a real wall: every work, the person and the bench share one centimetre scale. */
export function Elevation({ works, bench = false, linked = true }: { works: SizedWork[]; bench?: boolean; linked?: boolean }) {
  const span = works.reduce((sum, w) => sum + Math.max(w.stands ? w.cm.height * w.image.ratio : w.cm.width, 60) + 34, bench ? 330 : 110)
  const wall = Math.max(186, ...works.map(w => 158 + (w.stands ? w.cm.height - 80 : Math.max(w.cm.height / 2, w.cm.height - 138))))
  return (
    <div className="elevation" style={{ '--span': span, '--wall': wall } as CSSProperties} tabIndex={0} role="group" aria-label="Works shown to scale on a wall">
      <div className="elevation-wall">
        <figure className="elev-person">
          <svg viewBox="0 0 48 165" aria-hidden="true"><path fill="currentColor" d="M24 0c4.600 0 7.500 3.600 7.500 9 0 4.300-1.500 7.800-3.800 9.700V23c6.300 1.600 10.300 3.600 11.300 9.500 1.800 10.500 3 23 3.300 34.500.1 4.500-.8 8-2.600 10.500l2.300 32.500c-3 1.200-6.200 1.900-9.500 2.200L31 160c2.400 1 4.600 2.600 5 5H25.500L24.600 113h-1.200L22.500 165H12c.4-2.400 2.600-4 5-5l-1.500-47.800c-3.300-.3-6.500-1-9.500-2.200l2.300-32.500C6.500 75 5.600 71.500 5.700 67 6 55.500 7.200 43 9 32.500c1-5.900 5-7.900 11.300-9.500v-4.300c-2.300-1.900-3.800-5.400-3.800-9.700 0-5.400 2.900-9 7.500-9Z"/></svg>
          <figcaption>165 cm</figcaption>
        </figure>
        {works.map(w => {
          const stands = w.stands
          const body = <Image src={w.image.src} alt={w.image.alt} width={Math.round(w.cm.width * 10)} height={Math.round(w.cm.height * 10)} style={{ bottom: `calc(${stands ? 70 : Math.max(12, 150 - w.cm.height / 2)} * var(--cm))`, width: `calc(${stands ? w.cm.height * w.image.ratio : w.cm.width} * var(--cm))`, height: `calc(${w.cm.height} * var(--cm))` }} />
          return (
            <figure key={w.slug} className="elev-work" style={{ '--w': Math.max(w.stands ? w.cm.height * w.image.ratio : w.cm.width, 60) } as CSSProperties}>
              {linked ? <Link href={`/artworks/${w.slug}`} className="elev-hang" aria-label={`View ${w.title}`}>{body}{stands && <i className="plinth" style={{ width: `calc(${w.cm.height * w.image.ratio} * var(--cm))` }} />}</Link> : <div className="elev-hang">{body}{stands && <i className="plinth" style={{ width: `calc(${w.cm.height * w.image.ratio} * var(--cm))` }} />}</div>}
              <figcaption><span>{w.artist}</span><span className="work-title">{w.title}</span><span>{w.dimensions}</span></figcaption>
            </figure>
          )
        })}
        {bench && <figure className="elev-bench"><svg viewBox="0 0 160 46" aria-hidden="true"><path fill="currentColor" d="M0 0h160v9H0zM12 9h7v37h-7zM141 9h7v37h-7z"/></svg><figcaption>Bench, 160 cm</figcaption></figure>}
      </div>
    </div>
  )
}
