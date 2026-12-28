import { useEffect, useRef, useState } from 'react'
import { usePalette } from '@/lib/theme'

const DOTS = 10
const MOUSE = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

/**
 * A ring that follows the mouse and a trail of dots, like steps of gradient
 * descent. The normal pointer stays. Phones and reduced motion do without it.
 */
export default function Cursor() {
  const [on, setOn] = useState(() => matchMedia(MOUSE).matches)
  useEffect(() => {
    const query = matchMedia(MOUSE)
    const update = () => setOn(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return on ? <Follower /> : null
}

function Follower() {
  const root = useRef<HTMLDivElement>(null)
  const { shade } = usePalette()

  useEffect(() => {
    const el = root.current
    if (!el) return
    const [ring, ...dots] = [...el.children] as HTMLElement[]
    const mouse = { x: 0, y: 0 }
    const at = { x: 0, y: 0, size: 1 }
    const trail = dots.map(() => ({ x: 0, y: 0 }))
    let shown = false
    let over = false
    let down = false
    let frame = 0
    let last = 0
    let scroll = window.scrollY

    const paint = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const near = 1 - Math.exp(-dt * 16)
      const chain = 1 - Math.exp(-dt * 30)
      at.x += (mouse.x - at.x) * near
      at.y += (mouse.y - at.y) * near
      const size = (over ? 1.55 : 1) * (down ? 0.75 : 1)
      at.size += (size - at.size) * near
      ring.style.transform = `translate(${at.x}px, ${at.y}px) scale(${at.size})`
      let moving = Math.hypot(mouse.x - at.x, mouse.y - at.y) + Math.abs(size - at.size) * 20
      let ahead = mouse
      trail.forEach((p, i) => {
        p.x += (ahead.x - p.x) * chain
        p.y += (ahead.y - p.y) * chain
        ahead = p
        const far = Math.hypot(mouse.x - p.x, mouse.y - p.y)
        moving = Math.max(moving, far)
        // Dots fade in as they fall behind, so nothing covers the text at rest.
        dots[i].style.opacity = String(Math.min(1, Math.max(0, (far - 12) / 26)))
        dots[i].style.transform = `translate(${p.x}px, ${p.y}px) scale(${1 - (i / DOTS) * 0.65})`
      })
      // Sleep until the next movement.
      frame = moving > 0.2 ? requestAnimationFrame(paint) : 0
    }
    const wake = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(paint)
    }

    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      mouse.x = e.clientX
      mouse.y = e.clientY
      if (!shown) {
        // Appear under the pointer instead of flying in from the corner.
        shown = true
        for (const p of [at, ...trail]) Object.assign(p, mouse)
        el.style.opacity = '1'
      }
      const target = e.target instanceof HTMLElement || e.target instanceof SVGElement ? e.target : null
      over = !!target?.closest('a, button:not(:disabled)') || target?.style.cursor === 'pointer'
      ring.toggleAttribute('data-over', over)
      wake()
    }
    const press = (e: PointerEvent) => {
      down = e.type === 'pointerdown'
      if (shown) wake()
    }
    // The trail belongs to the page: scrolling pulls it away and it catches up.
    const scrolled = () => {
      const by = Math.max(-140, Math.min(140, window.scrollY - scroll))
      scroll = window.scrollY
      if (!shown) return
      at.y -= by * 0.25
      trail.forEach((p, i) => (p.y -= by * (0.3 + (i / DOTS) * 0.5)))
      wake()
    }
    const leave = () => {
      shown = false
      el.style.opacity = '0'
    }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerdown', press)
    window.addEventListener('pointerup', press)
    window.addEventListener('scroll', scrolled, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('pointerup', press)
      window.removeEventListener('scroll', scrolled)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div ref={root} className="cursor" aria-hidden>
      <span className="cursor-ring" />
      {Array.from({ length: DOTS }, (_, i) => (
        <span key={i} className="cursor-dot" style={{ background: shade(0.92 - (i / (DOTS - 1)) * 0.8) }} />
      ))}
    </div>
  )
}
