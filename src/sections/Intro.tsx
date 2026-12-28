import { useEffect, useState, type CSSProperties } from 'react'
import { useReducedMotion } from 'motion/react'
import { LuMail } from 'react-icons/lu'
import { BUILDS, CONTACT, JOB, NAME } from '@/constants/profile'
import { LINKS } from '@/lib/links'
import { usePalette } from '@/lib/theme'

const ICONS = [...LINKS, { label: 'Email', url: CONTACT.email && `mailto:${CONTACT.email}`, Icon: LuMail }]
const LETTERS = NAME.replaceAll(' ', '').length

/** The first thing visitors read: name, role, what you build and where to go. */
export default function Intro() {
  const { shade } = usePalette()
  const words = NAME.split(' ')
  return (
    <div className="intro">
      <h1 className="display text-[clamp(2.5rem,5.6vw,5.5rem)]">
        <span className="sr-only">{NAME}</span>
        {words.map((word, w) => {
          const before = words.slice(0, w).join('').length
          return (
            <span key={w} className="intro-word" aria-hidden>
              {[...word].map((char, c) => {
                const i = before + c
                const style = { '--i': i, '--tint': shade(i / (LETTERS - 1)) } as CSSProperties
                return (
                  <span key={c} className="intro-letter" style={style}>
                    {char}
                  </span>
                )
              })}
            </span>
          )
        })}
      </h1>
      <p
        className="intro-rise text-muted mt-4 text-base sm:text-lg"
        style={{ '--after': '0.7s' } as CSSProperties}
      >
        {JOB.role}, {JOB.company}
      </p>
      <Builds />
      <div
        className="intro-rise mt-3.5 flex items-center gap-2.5 sm:mt-6 sm:gap-3"
        style={{ '--after': '1s' } as CSSProperties}
      >
        <a href="#contact" className="btn btn-solid pointer-events-auto mr-1 whitespace-nowrap">
          Let’s talk
        </a>
        {ICONS.filter(({ url }) => url).map(({ label, url, Icon }) => (
          <a
            key={label}
            href={url}
            aria-label={label}
            title={label}
            className="intro-link pointer-events-auto"
          >
            <span className="contact-icon">
              <Icon aria-hidden />
            </span>
          </a>
        ))}
      </div>
    </div>
  )
}

/** "I ..." with an ending that types itself, then changes. */
function Builds() {
  const { shade } = usePalette()
  const reduced = useReducedMotion() ?? false
  const [at, setAt] = useState({ line: 0, shown: 0, erasing: false })
  const full = BUILDS[at.line]

  useEffect(() => {
    if (reduced) return
    const typed = at.shown === full.length
    const pause = at.erasing ? 28 : typed ? 1900 : at.shown === 0 ? 350 : 62
    const timer = window.setTimeout(() => {
      setAt(({ line, shown, erasing }) => {
        if (!erasing) return typed ? { line, shown, erasing: true } : { line, shown: shown + 1, erasing }
        return shown > 0
          ? { line, shown: shown - 1, erasing }
          : { line: (line + 1) % BUILDS.length, shown: 0, erasing: false }
      })
    }, pause)
    return () => clearTimeout(timer)
  }, [at, full, reduced])

  return (
    <p
      className="intro-builds intro-rise mt-3 text-base whitespace-nowrap sm:mt-5 sm:text-xl"
      style={{ '--after': '0.85s' } as CSSProperties}
    >
      <span className="sr-only">I {BUILDS.join(', ')}.</span>
      <span aria-hidden>
        I{' '}
        <span className="font-semibold" style={{ color: shade(0.42) }}>
          {reduced ? full : full.slice(0, at.shown)}
        </span>
        {!reduced && <span className="intro-caret" style={{ background: shade(0.42) }} />}
      </span>
    </p>
  )
}
