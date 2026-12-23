/** Geometry for a canvas turning on one edge. All lengths in px, angles in degrees. */
export const PERSPECTIVE = 2400
const rad = Math.PI / 180
/** How much room a canvas of this length takes when turned by `deg`, including its visible side. */
export function apparent(length: number, thickness: number, deg: number) {
  const s = Math.sin(deg * rad), c = Math.cos(deg * rad)
  return thickness * s + (length * c * PERSPECTIVE) / (PERSPECTIVE + length * s)
}
/** The angle at which a canvas exactly fills `slot`. */
export function angleFor(slot: number, length: number, thickness: number) {
  let lo = 20, hi = 89.5
  if (apparent(length, thickness, lo) <= slot) return lo
  for (let i = 0; i < 24; i++) { const mid = (lo + hi) / 2; if (apparent(length, thickness, mid) > slot) lo = mid; else hi = mid }
  return hi
}
export const sideWidth = (thickness: number, deg: number) => thickness * Math.sin(deg * rad)
