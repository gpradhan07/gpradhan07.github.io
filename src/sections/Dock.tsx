import { useEffect, useState } from 'react'
import { motion, MotionConfig } from 'motion/react'

/** In page order. */
const STOPS = [
  ['home', 'Home'],
  ['about', 'About'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['resume', 'Resume'],
  ['contact', 'Contact'],
] as const

/** The site's menu: a floating bar whose highlight slides to the current section. */
export default function Dock() {
  const [current, setCurrent] = useState<string>('home')

  useEffect(() => {
    const update = () => {
      const middle = window.innerHeight / 2
      const passed = STOPS.filter(([id]) => {
        const el = document.getElementById(id)
        return el && el.getBoundingClientRect().top <= middle
      })
      setCurrent(passed.at(-1)?.[0] ?? 'home')
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <motion.nav layoutRoot aria-label="Sections" className="dock">
        {STOPS.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            // Seven names do not fit on a phone.
            className={id === 'home' ? 'max-sm:hidden' : undefined}
            aria-current={current === id ? 'location' : undefined}
          >
            {current === id && (
              <motion.span
                layoutId="dock-highlight"
                className="dock-highlight"
                style={{ borderRadius: 999 }}
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            <span className="relative">{label}</span>
          </a>
        ))}
      </motion.nav>
    </MotionConfig>
  )
}
