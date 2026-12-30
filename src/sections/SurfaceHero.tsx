import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import Intro from '@/sections/Intro'
import LossCurve from '@/plots/LossCurve'
import { WELLS } from '@/lib/surface'
import type { Reading } from '@/three/SurfaceScene'

const SurfaceScene = lazy(() => import('@/three/SurfaceScene'))

export default function SurfaceHero() {
  const section = useRef<HTMLElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  const labels = useRef<HTMLDivElement>(null)
  const progress = useRef(0)
  const reduced = useReducedMotion() ?? false
  const [reading, setReading] = useState<Reading | null>(null)

  useEffect(() => {
    const update = () => {
      const el = section.current
      if (!el || reduced) return
      const travel = el.offsetHeight - window.innerHeight
      const p = travel > 0 ? Math.min(1, Math.max(0, window.scrollY / travel)) : 0
      progress.current = p
      if (overlay.current) {
        overlay.current.style.opacity = String(Math.max(0, 1 - p * 3.2))
        overlay.current.style.visibility = p > 0.32 ? 'hidden' : 'visible'
      }
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [reduced])

  return (
    <section id="home" ref={section} className={reduced ? 'h-svh' : 'h-[200svh]'}>
      <div className="bg-paper sticky top-0 h-svh overflow-hidden">
        <Suspense fallback={null}>
          <SurfaceScene progress={progress} labels={labels} reduced={reduced} onReading={setReading} />
        </Suspense>

        <div ref={overlay} className="pointer-events-none absolute inset-0">
          <div ref={labels} className="absolute inset-0">
            {WELLS.map((w) => (
              <div key={w.id} className="absolute top-0 left-0 w-0">
                <a href={`#${w.id}`} className="well-label">
                  <span>{w.label}</span>
                </a>
              </div>
            ))}
          </div>

          <div className="absolute top-0 left-0 max-w-[92vw] p-6 sm:py-10 sm:px-[clamp(2.5rem,5vw,5rem)]">
            <Intro />
          </div>

          {/* Appears with the first ball, never before the landscape it describes. */}
          <div
            className={`absolute bottom-0 left-0 p-6 pb-24 transition-opacity duration-700 sm:px-[clamp(2.5rem,5vw,5rem)] min-[1400px]:pb-10 ${reading ? '' : 'opacity-0'}`}
          >
            <figure className="loss-graph mb-5 w-80" aria-hidden>
              <figcaption className="mb-2 font-medium tabular-nums">
                Model error: {(reading?.loss ?? 1).toFixed(2)}
              </figcaption>
              <div className="loss-graph-plot">
                <LossCurve reading={reading} />
              </div>
            </figure>
            <Readout reading={reading} />
          </div>
        </div>
      </div>
    </section>
  )
}

function Readout({ reading }: { reading: Reading | null }) {
  const well = reading?.well
  return (
    <p className="min-h-6" aria-live="polite">
      {well && !reading.auto ? (
        <>
          {well.id === 'contact' ? 'Global minimum: ' : 'Local minimum: '}
          <a href={`#${well.id}`} className="pointer-events-auto font-medium underline underline-offset-4">
            {well.label}
          </a>
        </>
      ) : (
        <span className="text-muted">Click the landscape to drop a ball</span>
      )}
    </p>
  )
}
