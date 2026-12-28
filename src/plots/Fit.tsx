import { useCallback } from 'react'
import type { MotionValue } from 'motion/react'
import Plot, { normal, rand, type Draw } from '@/plots/Plot'

const curve = (x: number) => 0.14 + 0.66 / (1 + Math.exp(-(x - 0.48) * 9)) + 0.05 * Math.sin(x * 9)
const POINTS = Array.from({ length: 150 }, (_, i) => {
  const x = 0.03 + 0.94 * rand(i + 1)
  return {
    x,
    y: curve(x) + normal(i + 300) * 0.075,
    mx: rand(i + 600),
    my: rand(i + 900),
  }
})

/** Scattered points gather around a curve as `clean` goes from 0 to 1. */
export default function Fit({ clean, reduced }: { clean: MotionValue<number>; reduced: boolean }) {
  const draw = useCallback<Draw>(
    (ctx, w, h, t, _pointer, colors) => {
      const raw = reduced ? 1 : clean.get()
      const k = raw * raw * (3 - 2 * raw)
      const px = (x: number) => 6 + x * (w - 12)
      const py = (y: number) => h - 6 - y * (h - 12)
      ctx.strokeStyle = colors.faint
      ctx.lineWidth = 1
      for (let i = 0; i <= 5; i++) {
        ctx.beginPath()
        ctx.moveTo(px(0), py(i / 5))
        ctx.lineTo(px(1), py(i / 5))
        ctx.moveTo(px(i / 5), py(0))
        ctx.lineTo(px(i / 5), py(1))
        ctx.stroke()
      }

      // The fit appears once the data has started to make sense.
      const reach = Math.max(0, (k - 0.35) / 0.65)
      if (reach > 0) {
        const n = Math.max(2, Math.round(100 * reach))
        const xs = Array.from({ length: n }, (_, i) => (i / (n - 1)) * reach)
        const band = (x: number) => 0.055 + 0.06 * Math.abs(x - 0.5)
        ctx.beginPath()
        xs.forEach((x) => ctx.lineTo(px(x), py(curve(x) + band(x))))
        xs.toReversed().forEach((x) => ctx.lineTo(px(x), py(curve(x) - band(x))))
        ctx.fillStyle = 'rgb(31 158 137 / 0.16)'
        ctx.fill()
        ctx.beginPath()
        xs.forEach((x) => ctx.lineTo(px(x), py(curve(x))))
        ctx.strokeStyle = colors.ink
        ctx.lineWidth = 3
        ctx.stroke()
      }

      POINTS.forEach((p, i) => {
        const x = p.mx + (p.x - p.mx) * k
        const y = p.my + (p.y - p.my) * k
        const drift = (1 - k) * 0.012 + 0.002
        ctx.beginPath()
        ctx.arc(px(x + Math.sin(t + i) * drift), py(y + Math.cos(t * 0.8 + i * 2) * drift), 4.5, 0, 7)
        ctx.fillStyle = colors.shade(0.05 + 0.75 * p.x)
        ctx.globalAlpha = 0.8
        ctx.fill()
      })
      ctx.globalAlpha = 1

      // One prediction slides along the curve.
      if (reach >= 0.98) {
        const x = 0.5 + 0.42 * Math.sin(t * 0.5)
        const y = curve(x)
        ctx.strokeStyle = colors.ink
        ctx.lineWidth = 1.5
        ctx.setLineDash([5, 5])
        ctx.beginPath()
        ctx.moveTo(px(x), py(0))
        ctx.lineTo(px(x), py(y))
        ctx.lineTo(px(0), py(y))
        ctx.stroke()
        ctx.setLineDash([])
        ctx.beginPath()
        ctx.arc(px(x), py(y), 10, 0, 7)
        ctx.fillStyle = '#fde725'
        ctx.fill()
        ctx.lineWidth = 2.5
        ctx.stroke()
      }
    },
    [clean, reduced],
  )
  return (
    <Plot
      draw={draw}
      label="Scattered points settling around a fitted curve"
      className="h-[clamp(280px,56svh,500px)]"
    />
  )
}
