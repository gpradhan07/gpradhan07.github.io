import { useMemo, useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react'
import Fit from '@/plots/Fit'
import Heading from '@/sections/Heading'
import { FACTS, INTRO, MISSION, WHAT_I_DO } from '@/constants/profile'

/** Stable pseudo-random in [-1, 1], so re-renders never reshuffle the letters. */
const noise = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return (s - Math.floor(s)) * 2 - 1
}

function Letter({ char, seed, clean }: { char: string; seed: number; clean: MotionValue<number> }) {
  const mess = useTransform(clean, [0, 1], [1, 0])
  const x = useTransform(mess, (m) => m * noise(seed) * 34)
  const y = useTransform(mess, (m) => m * noise(seed + 50) * 58)
  const rotate = useTransform(mess, (m) => m * noise(seed + 99) * 75)
  return (
    <motion.span className="inline-block" style={{ x, y, rotate }}>
      {char}
    </motion.span>
  )
}

export default function About() {
  const ref = useRef<HTMLHeadingElement>(null)
  const reduced = useReducedMotion() ?? false
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.95', 'end 0.55'],
  })
  const words = useMemo(() => MISSION.split(' '), [])

  return (
    <section id="about" className="band grid items-center gap-x-14 gap-y-12 lg:grid-cols-2">
      <div className="lg:col-span-2">
        <Heading>About</Heading>
      </div>
      <div>
        <h3 ref={ref} className="display max-w-[18ch] text-[clamp(1.7rem,3.3vw,3.25rem)]">
          <span className="sr-only">{MISSION}</span>
          <span aria-hidden>
            {words.map((word, w) => (
              <span key={w} className="mr-[0.24em] inline-block whitespace-nowrap">
                {reduced
                  ? word
                  : [...word].map((char, c) => (
                      <Letter key={c} char={char} seed={w * 17 + c} clean={scrollYProgress} />
                    ))}
              </span>
            ))}
          </span>
        </h3>
        <div className="mt-8 max-w-[56ch] space-y-4 text-lg leading-relaxed">
          {INTRO.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <dl className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2">
          {FACTS.map(([term, value]) => (
            <div key={term} className={value.length > 60 ? 'sm:col-span-2' : undefined}>
              <dt className="text-muted text-sm">{term}</dt>
              <dd className="mt-1 text-lg leading-snug">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Fit clean={scrollYProgress} reduced={reduced} />
      <ul className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:col-span-2 xl:grid-cols-4">
        {WHAT_I_DO.map(([title, text]) => (
          <li key={title} className="border-ink/25 border-t pt-4">
            <h4 className="text-xl font-semibold">{title}</h4>
            <p className="text-muted mt-2 leading-relaxed">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
