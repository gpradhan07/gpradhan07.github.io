import { useEffect, useRef } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { usePalette, type Palette } from '@/lib/theme'

export const FONT = '500 14px Geist, sans-serif'

export type Pointer = { x: number; y: number } | null
/** Draws one frame. `t` is seconds; it stands still for reduced motion. */
export type Draw = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  pointer: Pointer,
  colors: Palette,
) => void

/** Stable pseudo-random in [0, 1). */
export const rand = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return s - Math.floor(s)
}
/** Roughly normal, centred on zero. */
export const normal = (n: number) => rand(n) + rand(n + 0.37) + rand(n + 0.71) - 1.5

/** A sharp 2D canvas that only runs while it is on screen. */
export default function Plot({ draw, label, className }: { draw: Draw; label: string; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const visible = useInView(ref, { margin: '80px' })
  const reduced = useReducedMotion() ?? false
  const colors = usePalette()

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || !visible) return
    let pointer: Pointer = null
    let frame = 0
    const paint = (now: number) => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const dpr = Math.min(window.devicePixelRatio, 2)
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr)
        canvas.height = Math.round(h * dpr)
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      draw(ctx, w, h, reduced ? 6 : now / 1000, pointer, colors)
      frame = requestAnimationFrame(paint)
    }
    const move = (e: PointerEvent) => {
      pointer = { x: e.offsetX, y: e.offsetY }
    }
    const leave = () => {
      pointer = null
    }
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', leave)
    frame = requestAnimationFrame(paint)
    return () => {
      cancelAnimationFrame(frame)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
    }
  }, [draw, visible, reduced, colors])

  return <canvas ref={ref} role="img" aria-label={label} className={`block w-full ${className}`} />
}
