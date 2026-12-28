import { useCallback, useEffect, useRef } from 'react'
import Plot, { FONT, type Draw } from '@/plots/Plot'
import type { Reading } from '@/three/SurfaceScene'

/** The rolling ball's own loss at every step, straight from the optimiser. */
export default function LossCurve({ reading }: { reading: Reading | null }) {
  const points = useRef<{ step: number; loss: number }[]>([])

  useEffect(() => {
    if (!reading) return
    const last = points.current.at(-1)
    if (last && reading.step < last.step) points.current = []
    points.current.push({ step: reading.step, loss: reading.loss })
  }, [reading])

  const draw = useCallback<Draw>((ctx, w, h, _t, _pointer, colors) => {
    const list = points.current
    const left = 30
    const bottom = h - 24
    const top = 10
    const right = w - 8
    const end = Math.max(60, list.at(-1)?.step ?? 0)
    const px = (s: number) => left + (s / end) * (right - left)
    const py = (l: number) => bottom - l * (bottom - top)
    ctx.font = FONT
    ctx.fillStyle = colors.muted
    ctx.strokeStyle = colors.faint
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'right'
    for (const l of [0, 0.5, 1]) {
      ctx.fillText(l === 0.5 ? '0.5' : String(l), left - 8, py(l))
      ctx.beginPath()
      ctx.moveTo(left, py(l))
      ctx.lineTo(right, py(l))
      ctx.stroke()
    }
    ctx.textBaseline = 'alphabetic'
    ctx.fillText(`${end} steps`, right, h - 4)
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    for (let i = 1; i < list.length; i++) {
      ctx.strokeStyle = colors.shade(Math.min(0.82, list[i].loss))
      ctx.beginPath()
      ctx.moveTo(px(list[i - 1].step), py(list[i - 1].loss))
      ctx.lineTo(px(list[i].step), py(list[i].loss))
      ctx.stroke()
    }
    const tip = list.at(-1)
    if (tip) {
      ctx.fillStyle = colors.shade(Math.min(0.82, tip.loss))
      ctx.beginPath()
      ctx.arc(px(tip.step), py(tip.loss), 5.5, 0, 7)
      ctx.fill()
    }
    ctx.lineWidth = 1
  }, [])

  return <Plot draw={draw} label="Loss falling as the ball rolls downhill" className="h-full" />
}
