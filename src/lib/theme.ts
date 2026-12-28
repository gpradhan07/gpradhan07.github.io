import { useSyncExternalStore } from 'react'
import { viridis } from '@/lib/viridis'

export type Theme = 'light' | 'dark'

/**
 * Colours for everything drawn on a canvas. `paper`, `ink` and `muted` repeat
 * the CSS variables in index.css. `shade` is viridis, but on dark paper it
 * skips the near-black purples, which could not be seen there.
 */
export const PALETTES = {
  light: {
    dark: false,
    paper: '#f7f6f9',
    ink: '#1b0a2a',
    muted: '#6a6276',
    faint: 'rgb(27 10 42 / 0.18)',
    lift: (t: number) => t,
    shade: viridis,
  },
  dark: {
    dark: true,
    paper: '#0c0c0e',
    ink: '#f4f4f5',
    muted: '#a6a6ae',
    faint: 'rgb(244 244 245 / 0.18)',
    lift: (t: number) => 0.32 + 0.68 * Math.min(1, Math.max(0, t)),
    shade: (t: number) => viridis(0.32 + 0.68 * Math.min(1, Math.max(0, t))),
  },
}
export type Palette = (typeof PALETTES)[Theme]

const KEY = 'theme'
const listeners = new Set<() => void>()
const read = (): Theme => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
const saved = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}
const apply = (theme: Theme) => {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PALETTES[theme].paper)
  listeners.forEach((l) => l())
}

/**
 * Swap the theme behind a wave of viridis that spreads from `from`. index.css
 * draws the wave; this moves its radius. Older browsers and visitors who prefer
 * less motion get the plain, instant change.
 */
function reveal(theme: Theme, from: Element) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return apply(theme)
  }
  const box = from.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
  const band = Math.max(140, far * 0.26)
  const root = document.documentElement
  root.style.setProperty('--wave-x', `${x}px`)
  root.style.setProperty('--wave-y', `${y}px`)
  root.style.setProperty('--wave-band', `${band}px`)
  const change = document.startViewTransition(() => apply(theme))
  change.ready.then(
    () => {
      const wave = root.animate(
        { '--wave-r': [`${-band}px`, `${far + band}px`] },
        {
          duration: 1100,
          easing: 'cubic-bezier(0.5, 0, 0.3, 1)',
          // Holds the last frame until the browser takes the wave away.
          fill: 'both',
          pseudoElement: '::view-transition',
        },
      )
      change.finished.then(() => wave.cancel())
    },
    // Skipped by a second press or a hidden tab. The theme has changed anyway.
    () => {},
  )
}

/** index.html sets the first theme before anything is painted. */
export function setTheme(theme: Theme, from: Element) {
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Private windows may refuse; the choice then lasts until the page closes.
  }
  reveal(theme, from)
}

// Follow the device until the visitor chooses for themselves.
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  if (!saved()) apply(e.matches ? 'dark' : 'light')
})
// Keep other open tabs in step.
window.addEventListener('storage', (e) => {
  if (e.key === KEY && (e.newValue === 'dark' || e.newValue === 'light')) apply(e.newValue)
})

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
export const useTheme = () => useSyncExternalStore(subscribe, read)
export const usePalette = (): Palette => PALETTES[useTheme()]
