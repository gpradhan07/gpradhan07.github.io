/**
 * The hero's loss surface. One function drives the mesh, the colours and the
 * optimiser, so a ball always rolls on exactly the terrain that is drawn.
 */

export type Well = {
  id: string
  label: string
  x: number
  z: number
  depth: number
  sigma: number
}

/** One valley per section. `contact` is the deepest: the global minimum. */
export const WELLS: Well[] = [
  { id: 'about', label: 'About', x: -1.6, z: 2.4, depth: 0.15, sigma: 1.0 },
  { id: 'experience', label: 'Experience', x: 5.2, z: 3.1, depth: 0.29, sigma: 1.0 },
  { id: 'projects', label: 'Projects', x: 4.8, z: -3.6, depth: 0.45, sigma: 1.0 },
  { id: 'skills', label: 'Skills', x: -0.2, z: -2.6, depth: 0.55, sigma: 1.2 },
  { id: 'contact', label: 'Contact', x: 2.6, z: -0.3, depth: 0.91, sigma: 1.25 },
]

const HILLS = [
  { x: -5, z: -1, height: 0.04, sigma: 1.8 },
  { x: 5.5, z: -4, height: 0.07, sigma: 1.7 },
  { x: -4, z: 4.5, height: 0.04, sigma: 1.4 },
]

const BASE = 0.93
const BOWL = 0.002
const CENTRE = { x: 1.4, z: 0.2 }

/** World units per unit of loss. */
export const HEIGHT = 3.4
export const EXTENT = 26

/** Before the far field is flattened; this is what the optimiser follows. */
function rawLoss(x: number, z: number) {
  let h = BASE + BOWL * ((x - CENTRE.x) ** 2 + (z - CENTRE.z) ** 2)
  for (const w of WELLS) {
    h -= w.depth * Math.exp(-((x - w.x) ** 2 + (z - w.z) ** 2) / (2 * w.sigma ** 2))
  }
  for (const m of HILLS) {
    h += m.height * Math.exp(-((x - m.x) ** 2 + (z - m.z) ** 2) / (2 * m.sigma ** 2))
  }
  return h
}

export function loss(x: number, z: number) {
  const h = rawLoss(x, z)
  // The far field flattens out at 1 so it melts into the page background.
  // Monotone, so slope directions and minima match rawLoss.
  return h > 0.9 ? 0.9 + 0.1 * Math.tanh((h - 0.9) / 0.1) : h
}

export function gradient(x: number, z: number): [number, number] {
  const e = 1e-3
  return [
    (rawLoss(x + e, z) - rawLoss(x - e, z)) / (2 * e),
    (rawLoss(x, z + e) - rawLoss(x, z - e)) / (2 * e),
  ]
}

export type Descent = { path: [number, number][]; well: Well }

/** Gradient descent with momentum on the normalised gradient. */
export function descend(x0: number, z0: number): Descent {
  const path: [number, number][] = [[x0, z0]]
  let [x, z] = [x0, z0]
  let [vx, vz] = [0, 0]
  for (let i = 0; i < 400; i++) {
    const [gx, gz] = gradient(x, z)
    const size = Math.hypot(gx, gz)
    if (size < 0.004 && Math.hypot(vx, vz) < 0.012) break
    // Step decay: long runs would otherwise circle a ridge forever.
    const lr = (0.07 * Math.exp(-Math.max(0, i - 170) / 60)) / (size + 0.045)
    vx = 0.72 * vx - lr * gx
    vz = 0.72 * vz - lr * gz
    x += vx
    z += vz
    path.push([x, z])
  }
  return { path, well: nearest(x, z).well }
}

function nearest(x: number, z: number) {
  let well = WELLS[0]
  let distance = Infinity
  for (const w of WELLS) {
    const d = Math.hypot(x - w.x, z - w.z)
    if (d < distance) [well, distance] = [w, d]
  }
  return { well, distance }
}
