import { useRef, useState } from 'react'
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu'

export type Slide = { src: string; alt: string; caption: string }

/** Pictures side by side: swipe, use the arrows, or pick a dot. All pictures are 1600 by 1000. */
export default function Carousel({ slides, label }: { slides: Slide[]; label: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)

  const go = (to: number) => {
    const el = track.current
    if (!el) return
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const next = (to + slides.length) % slides.length
    el.scrollTo({ left: next * el.clientWidth, behavior: calm ? 'instant' : 'smooth' })
  }

  return (
    <div role="group" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={track}
        tabIndex={0}
        aria-label={`${label}, scroll sideways`}
        role="region"
        onScroll={({ currentTarget: el }) => setAt(Math.round(el.scrollLeft / el.clientWidth))}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s) => (
          <img
            key={s.src}
            src={s.src}
            alt={s.alt}
            width={1600}
            height={1000}
            loading="lazy"
            className="h-auto w-full shrink-0 snap-center snap-always"
          />
        ))}
      </div>
      {slides.length > 1 && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-lg font-medium" aria-live="polite">
              {slides[at]?.caption}
            </p>
            <div className="-ml-1.5 mt-1 flex">
              {slides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Picture ${i + 1}: ${s.caption}`}
                  aria-current={i === at}
                  className="group grid h-7 min-w-6 place-items-center px-1.5"
                >
                  <span
                    className={`bg-ink block h-2 rounded-full transition-all ${i === at ? 'w-6' : 'w-2 opacity-30 group-hover:opacity-60'}`}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="flex shrink-0 gap-2 text-xl">
            <button type="button" onClick={() => go(at - 1)} aria-label="Previous picture" className="btn px-2.5! py-2.5!">
              <LuArrowLeft aria-hidden />
            </button>
            <button type="button" onClick={() => go(at + 1)} aria-label="Next picture" className="btn px-2.5! py-2.5!">
              <LuArrowRight aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
