import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { LuMenu, LuX } from 'react-icons/lu'
import { SITE_NAME, SITE_NAME_LEAD, SITE_NAME_TAIL } from '@/constants/site'

const NAV_ITEMS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
]

/** The slide finishes exactly when this section reaches the top of the view. */
const TRACK_TO = 'about'
const DESKTOP_QUERY = '(min-width: 640px)'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

/** Gentle in/out so the ends settle rather than stopping dead. */
const smoothstep = (t: number) => t * t * (3 - 2 * t)
const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n)

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  const headerRef = useRef<HTMLElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  // Written to the DOM directly from the scroll loop — putting this in React
  // state would re-render the whole nav on every frame of every scroll.
  const metrics = useRef({ available: 0, listWidth: 0, distance: 1, on: true })

  useLayoutEffect(() => {
    const header = headerRef.current
    const nav = navRef.current
    const list = listRef.current
    if (!header || !nav || !list) return

    const apply = () => {
      const { available, listWidth, distance, on } = metrics.current
      if (!available || !listWidth) return

      if (!on) {
        nav.style.maxWidth = `${available}px`
        return
      }

      // 0 at the top of the page, 1 once #about has risen to the viewport top.
      const progress = smoothstep(clamp01(window.scrollY / distance))

      // Ends at the links' own width, so they finish exactly centred.
      nav.style.maxWidth = `${available + (listWidth - available) * progress}px`
    }

    const measure = () => {
      const style = getComputedStyle(header)
      const target = document.getElementById(TRACK_TO)

      metrics.current = {
        available:
          header.clientWidth -
          parseFloat(style.paddingLeft) -
          parseFloat(style.paddingRight),
        listWidth: list.getBoundingClientRect().width,
        distance: Math.max(1, target?.offsetTop ?? window.innerHeight),
        on:
          window.matchMedia(DESKTOP_QUERY).matches &&
          !window.matchMedia(REDUCED_MOTION_QUERY).matches,
      }
      apply()
    }

    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        apply()
        frame = 0
      })
    }

    measure()

    const observer = new ResizeObserver(measure)
    observer.observe(header)
    observer.observe(list)
    window.addEventListener('scroll', onScroll, { passive: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const mql = window.matchMedia(DESKTOP_QUERY)
    // A resize past the breakpoint must not strand the mobile panel open.
    const onChange = () => setMenuOpen(false)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [menuOpen])

  return (
    <>
      {/* Content passes *under* the nav, and with no background behind the
          links, section text used to collide with them. This scrim fades
          content into the page background as it approaches. It sits between
          <main> (z-10) and the header (z-40) — it cannot live inside the
          header, because a z-indexed fixed element forms its own stacking
          context and nothing inside it can paint below <main>. */}
      <div
        aria-hidden
        className="from-background via-background/70 pointer-events-none fixed inset-x-0 top-0 z-30 h-32 bg-linear-to-b from-40% to-transparent"
      />

      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-40 flex flex-col items-center px-4 pt-4 sm:px-6 lg:px-8"
      >
        <div className="relative flex w-full justify-center">
          {/* Pinned to the left edge and deliberately *outside* <nav>: the nav
              narrows as you scroll, so anything inside it travels inward. Being
              absolutely positioned also keeps it out of the width measurement. */}
          <a
            href="#home"
            aria-label={`${SITE_NAME} — back to top`}
            className="absolute top-1/2 left-0 -translate-y-1/2 text-lg leading-none font-bold tracking-tight whitespace-nowrap transition-opacity hover:opacity-80 sm:text-xl"
          >
            <span className="text-primary">{SITE_NAME_LEAD}</span>
            <span className="text-accent">{SITE_NAME_TAIL}</span>
          </a>

          {/* No background, border or blur — the bar is chrome-free at every
          scroll position; only its width changes. */}
          <nav
            ref={navRef}
            aria-label="Main"
            className="flex w-full items-center py-3"
          >
            <div className="ml-auto flex shrink-0 items-center">
              {/* Below `sm` these move into the dropdown panel — five uppercase
              labels cannot fit on a 360px screen without shrinking the tap
              targets below a usable size. */}
              <ul ref={listRef} className="hidden items-center gap-1 sm:flex">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="text-secondary hover:text-primary hover:bg-border/40 block rounded-full px-3.5 py-2 text-[15px] font-medium tracking-wide whitespace-nowrap uppercase transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
                className="text-secondary hover:text-accent hover:border-accent/50 border-border ml-2 grid h-8 w-8 place-items-center rounded-full border transition-colors sm:hidden"
              >
                {menuOpen ? (
                  <LuX className="h-4 w-4" />
                ) : (
                  <LuMenu className="h-4 w-4" />
                )}
              </button>
            </div>
          </nav>
        </div>

        <div
          id="mobile-menu"
          className={[
            'bg-surface/90 border-border mt-2 w-full overflow-hidden rounded-2xl border shadow-lg backdrop-blur-md sm:hidden',
            'transition-all duration-300 ease-out',
            menuOpen
              ? 'max-h-80 opacity-100'
              : 'pointer-events-none max-h-0 border-transparent opacity-0',
          ].join(' ')}
        >
          <ul className="flex flex-col p-2">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="text-secondary hover:text-primary hover:bg-border/40 block rounded-xl px-4 py-3 text-[15px] font-medium tracking-wide uppercase transition-colors"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </header>
    </>
  )
}
