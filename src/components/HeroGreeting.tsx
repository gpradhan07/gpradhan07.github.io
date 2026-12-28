import { useMemo } from 'react'
import { GREETINGS } from '@/constants/site'
import { useTypewriter } from '@/hooks/useTypewriter'

/*
 * Script properties, not a hand-written codepoint range. A literal-character
 * class here is fragile: an earlier version wrote `יִ` inline, it decomposed
 * into two codepoints, and the class silently became U+05B4–U+FDFD — which
 * matches Devanagari and CJK, so Hindi and Japanese rendered right-to-left.
 */
const RTL_PATTERN = /[\p{sc=Arabic}\p{sc=Hebrew}\p{sc=Syriac}\p{sc=Thaana}]/u

export default function HeroGreeting() {
  const texts = useMemo(() => GREETINGS.map((item) => item.text), [])
  // Two entries share the same greeting (US and Singapore are both English),
  // so the invisible sizers are de-duplicated to avoid repeated DOM and keys.
  const uniqueTexts = useMemo(() => [...new Set(texts)], [texts])

  const { index, visible, reduced } = useTypewriter(texts)
  const current = GREETINGS[index]

  // Derived from the *whole* phrase, not the partial one — `dir="auto"` would
  // flip mid-word as characters appear.
  const dir = RTL_PATTERN.test(current.text) ? 'rtl' : 'ltr'

  return (
    <>
      <h1 className="text-3xl leading-tight font-bold sm:text-5xl lg:text-6xl">
        {/* Every phrase is stacked invisibly in the same grid cell, so the box
            is always as tall and wide as the longest one. Without this the
            heading resizes on each keystroke and shoves the page around. */}
        <span className="grid">
          {uniqueTexts.map((text) => (
            <span
              key={text}
              aria-hidden
              className="invisible col-start-1 row-start-1"
            >
              {text}
            </span>
          ))}

          <span
            dir={dir}
            aria-hidden
            // `text-left` despite `dir="rtl"`: an RTL line still shapes
            // right-to-left internally, but stays flush with the rest of the hero.
            className="col-start-1 row-start-1 text-left"
          >
            {visible}
            {!reduced && (
              <span
                aria-hidden
                className="bg-accent animate-caret ml-1 inline-block h-[0.85em] w-0.75 translate-y-[0.08em] align-baseline"
              />
            )}
          </span>
        </span>

        {/* Announced once, instead of narrating every keystroke. */}
        <span className="sr-only">{texts[0]}</span>
      </h1>

      <p
        aria-hidden
        className="text-secondary mt-2 text-[9px] font-medium tracking-[0.25em] uppercase sm:text-[10px]"
      >
        {current.language}
      </p>
    </>
  )
}
