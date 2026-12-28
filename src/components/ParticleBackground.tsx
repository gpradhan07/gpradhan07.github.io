import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Particles, {
  ParticlesProvider,
  useParticlesProvider,
} from '@tsparticles/react'
import { loadSlim } from '@tsparticles/slim'
import type { Container, Engine, ISourceOptions } from '@tsparticles/engine'

/** Reads the `--color-accent` token so the mesh follows the palette. */
function readAccent() {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue('--color-accent')
    .trim()
  return value || '#22D3EE'
}

/** Visual density knobs — see comment on `density` below before raising these. */
const TUNE = {
  count: 45,
  countMobile: 20,
  sizeMin: 1,
  sizeMax: 2,
  linkDistance: 130,
  grabDistance: 140,
}

/**
 * Tuned against the near-black background. `link` below ~0.2 composites to
 * roughly 1.2:1 against it, which reads as empty space — the dots show but the
 * connecting lines vanish.
 */
const OPACITY = { dot: 0.6, link: 0.25, grab: 0.7 }

/** The mesh is fully gone by the time this section reaches the viewport top. */
const FADE_UNTIL = 'about'

/** Matches Tailwind's `md` breakpoint — fewer particles below it. */
const DESKTOP_QUERY = '(min-width: 768px)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/** Gentle in/out so the fade eases rather than tracking scroll linearly. */
const smoothstep = (t: number) => t * t * (3 - 2 * t)
const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n)

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = (event: MediaQueryListEvent) => setMatches(event.matches)

    setMatches(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])

  return matches
}

function ParticlesLayer({ options }: { options: ISourceOptions }) {
  const { loaded } = useParticlesProvider()
  const wrapRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<Container | null>(null)
  const pausedRef = useRef(false)

  useEffect(() => {
    if (!loaded) return
    const wrap = wrapRef.current
    if (!wrap) return

    let distance = window.innerHeight
    let frame = 0

    const measure = () => {
      const target = document.getElementById(FADE_UNTIL)
      distance = Math.max(1, target?.offsetTop ?? window.innerHeight)
    }

    const apply = () => {
      // 1 at the top of the page, easing to 0 as #about rises into view.
      const opacity = 1 - smoothstep(clamp01(window.scrollY / distance))
      // Written straight to the DOM: this runs on every scroll frame, and
      // React state here would re-render the canvas wrapper each time.
      wrap.style.opacity = `${opacity}`

      // Once invisible, stop the simulation — otherwise tsParticles keeps
      // running its rAF loop and link-distance maths behind a hidden canvas
      // for the entire rest of the page.
      const shouldPause = opacity <= 0.001
      if (shouldPause !== pausedRef.current) {
        pausedRef.current = shouldPause
        if (shouldPause) containerRef.current?.pause()
        else containerRef.current?.play()
      }
    }

    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        apply()
        frame = 0
      })
    }

    const onResize = () => {
      measure()
      apply()
    }

    measure()
    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [loaded])

  if (!loaded) return null

  return (
    <div
      ref={wrapRef}
      aria-hidden
      // `z-0`, not `-z-10`: a negative z-index would paint *behind* the
      // opaque `bg-background` on <body>, hiding the canvas entirely.
      className="pointer-events-none fixed inset-0 z-0"
      style={{ willChange: 'opacity' }}
    >
      <Particles
        id="tsparticles"
        options={options}
        particlesLoaded={(container) => {
          containerRef.current = container ?? null
        }}
        className="h-full w-full"
      />
    </div>
  )
}

export default function ParticleBackground() {
  const isDesktop = useMediaQuery(DESKTOP_QUERY)
  const prefersReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY)
  const accent = useMemo(readAccent, [])

  const init = useCallback(async (engine: Engine) => {
    await loadSlim(engine)
  }, [])

  const options: ISourceOptions = useMemo(
    () => ({
      fullScreen: { enable: false },
      detectRetina: true,
      background: { color: 'transparent' },
      // 120, not 60: the cap throttles the whole canvas, so on a 120Hz
      // ProMotion display a 60 cap renders visibly less fluid than native.
      fpsLimit: 120,
      particles: {
        number: {
          value: isDesktop ? TUNE.count : TUNE.countMobile,
          // Density OFF: with it on, `value` is a *per-800x800-area* rate, so a
          // 1280x800 viewport silently rendered 112 particles instead of 70.
          density: { enable: false },
        },
        color: { value: accent },
        shape: { type: 'circle' },
        opacity: { value: OPACITY.dot },
        size: { value: { min: TUNE.sizeMin, max: TUNE.sizeMax } },
        links: {
          enable: true,
          distance: TUNE.linkDistance,
          color: accent,
          opacity: OPACITY.link,
          width: 1,
        },
        move: {
          enable: true,
          speed: 0.5,
          direction: 'none',
          random: false,
          straight: false,
          outModes: { default: 'out' },
        },
      },
      interactivity: {
        // Listen on `window` so the effect tracks the cursor even though the
        // canvas itself is `pointer-events: none`.
        detectsOn: 'window',
        events: {
          onHover: { enable: isDesktop, mode: 'grab' },
          onClick: { enable: isDesktop, mode: 'push' },
          resize: { enable: true },
        },
        modes: {
          grab: {
            distance: TUNE.grabDistance,
            links: { opacity: OPACITY.grab },
          },
          push: { quantity: 2 },
        },
      },
    }),
    [isDesktop, accent],
  )

  if (prefersReducedMotion) return null

  return (
    <ParticlesProvider init={init}>
      <ParticlesLayer options={options} />
    </ParticlesProvider>
  )
}
