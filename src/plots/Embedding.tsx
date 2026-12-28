import Plot, { normal, type Draw } from '@/plots/Plot'

const CENTRES = [
  [-1.1, 0.5, 0.3],
  [0.9, 0.75, -0.5],
  [0.15, -0.8, 0.8],
  [-0.7, -0.6, -0.9],
  [1.25, -0.35, 0.6],
  [0, 0.35, -1.2],
]
const POINTS = CENTRES.flatMap((c, g) =>
  Array.from({ length: 60 }, (_, i) => ({
    g,
    p: c.map((v, a) => v + normal(g * 500 + i * 3 + a) * 0.5),
  })),
)
const gap = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const closest = (i: number, n: number) =>
  POINTS.map((q, j) => [gap(POINTS[i].p, q.p), j])
    .sort((a, b) => a[0] - b[0])
    .slice(1, n + 1)
    .map(([, j]) => j)
const LINKS = POINTS.flatMap((_, i) => closest(i, 2).map((j) => [i, j]))

const draw: Draw = (ctx, w, h, t, pointer, colors) => {
  const a = t * 0.16
  // Over a full turn the cloud reaches 2.2 to each side, 1.2 up and 2.3 down, plus the dots themselves.
  const size = Math.min((w - 20) / 4.4, (h - 20) / 3.5)
  const middle = h / 2 - size * 0.54
  const dots = POINTS.map(({ p: [x, y, z], g }) => {
    const rx = x * Math.cos(a) + z * Math.sin(a)
    const rz = z * Math.cos(a) - x * Math.sin(a)
    const ry = y * 0.95 - rz * 0.3
    const k = 5 / (5 - rz)
    return { x: w / 2 + rx * k * size, y: middle - ry * k * size, k, z: rz, g }
  })
  ctx.lineWidth = 1
  ctx.globalAlpha = 0.28
  for (const [i, j] of LINKS) {
    ctx.strokeStyle = colors.shade(0.08 + dots[i].g * 0.14)
    ctx.beginPath()
    ctx.moveTo(dots[i].x, dots[i].y)
    ctx.lineTo(dots[j].x, dots[j].y)
    ctx.stroke()
  }
  for (const d of dots.toSorted((p, q) => p.z - q.z)) {
    ctx.globalAlpha = Math.min(1, 0.55 + (d.z + 1.5) * 0.17)
    ctx.fillStyle = colors.shade(0.08 + d.g * 0.14)
    ctx.beginPath()
    ctx.arc(d.x, d.y, 4.6 * d.k, 0, 7)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  if (!pointer) return
  // Under the cursor: a point and its nearest neighbours.
  let near = 0
  let best = 60
  dots.forEach((d, i) => {
    const far = Math.hypot(d.x - pointer.x, d.y - pointer.y)
    if (far < best) [near, best] = [i, far]
  })
  if (best === 60) return
  ctx.strokeStyle = colors.ink
  ctx.lineWidth = 2
  for (const j of closest(near, 8)) {
    ctx.beginPath()
    ctx.moveTo(dots[near].x, dots[near].y)
    ctx.lineTo(dots[j].x, dots[j].y)
    ctx.stroke()
  }
  ctx.fillStyle = '#fde725'
  ctx.beginPath()
  ctx.arc(dots[near].x, dots[near].y, 9, 0, 7)
  ctx.fill()
  ctx.stroke()
}

export default function Embedding() {
  return (
    <Plot
      draw={draw}
      label="A rotating cloud of points in clusters, like word embeddings"
      className="h-[clamp(300px,60svh,520px)]"
    />
  )
}
