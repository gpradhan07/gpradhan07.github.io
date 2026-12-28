import { useEffect, useMemo, useState } from 'react'

const TYPE_MS = 75
const DELETE_MS = 35
/** How long a finished phrase stays on screen before it is erased. */
const HOLD_MS = 1700
/** Beat between an empty line and the next phrase starting. */
const SWAP_MS = 400

/**
 * Splits on grapheme clusters, not code units. `'नमस्ते'.slice(0, 3)` cuts
 * through a conjunct and renders broken glyphs; the same applies to Japanese
 * and to any combining mark. `Intl.Segmenter` groups them correctly.
 */
function toGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    return Array.from(segmenter.segment(text), (part) => part.segment)
  }
  // Code points still beat code units for anything outside the BMP.
  return Array.from(text)
}

export function useTypewriter(texts: string[]) {
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  const clusters = useMemo(() => texts.map(toGraphemes), [texts])

  const [index, setIndex] = useState(0)
  const [count, setCount] = useState(0)
  const [erasing, setErasing] = useState(false)

  useEffect(() => {
    if (reduced) return

    const current = clusters[index]
    const typing = !erasing && count < current.length
    const finished = !erasing && count === current.length
    const erasingOn = erasing && count > 0

    const delay = typing
      ? TYPE_MS
      : finished
        ? HOLD_MS
        : erasingOn
          ? DELETE_MS
          : SWAP_MS

    const timer = setTimeout(() => {
      if (typing) setCount(count + 1)
      else if (finished) setErasing(true)
      else if (erasingOn) setCount(count - 1)
      else {
        setErasing(false)
        setIndex((value) => (value + 1) % clusters.length)
      }
    }, delay)

    return () => clearTimeout(timer)
  }, [clusters, index, count, erasing, reduced])

  return {
    index: reduced ? 0 : index,
    visible: reduced ? texts[0] : clusters[index].slice(0, count).join(''),
    reduced,
  }
}
