import { useEffect, useRef } from 'react'

/** How hard the ring chases the pointer each frame. Lower = more lag. */
const EASE = 0.18
/** Ring scale when hovering something interactive. */
const HOVER_SCALE = 1.7
/** Elements that trigger the hover state. */
const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, [data-cursor]'

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Touch/stylus devices have no hovering pointer to follow.
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    let pointerX = window.innerWidth / 2
    let pointerY = window.innerHeight / 2
    let ringX = pointerX
    let ringY = pointerY
    let scale = 1
    let targetScale = 1
    let seen = false
    let frame = 0

    document.documentElement.classList.add('has-custom-cursor')

    const onMove = (event: PointerEvent) => {
      pointerX = event.clientX
      pointerY = event.clientY

      if (!seen) {
        // Snap on first sight so the ring doesn't fly in from the centre.
        seen = true
        ringX = pointerX
        ringY = pointerY
        dot.style.opacity = '1'
        ring.style.opacity = '1'
      }

      dot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`

      const target = event.target as Element | null
      targetScale = target?.closest?.(INTERACTIVE) ? HOVER_SCALE : 1
    }

    const onLeave = () => {
      dot.style.opacity = '0'
      ring.style.opacity = '0'
      seen = false
    }

    const onDown = () => {
      targetScale = 0.8
    }
    const onUp = () => {
      targetScale = 1
    }

    const tick = () => {
      ringX += (pointerX - ringX) * EASE
      ringY += (pointerY - ringY) * EASE
      scale += (targetScale - scale) * EASE
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.documentElement.classList.remove('has-custom-cursor')
    }
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50">
      <div
        ref={ringRef}
        className="border-accent absolute top-0 left-0 h-8 w-8 rounded-full border opacity-0 transition-opacity duration-200 will-change-transform"
      />
      <div
        ref={dotRef}
        className="bg-accent absolute top-0 left-0 h-1.5 w-1.5 rounded-full opacity-0 transition-opacity duration-200 will-change-transform"
      />
    </div>
  )
}
