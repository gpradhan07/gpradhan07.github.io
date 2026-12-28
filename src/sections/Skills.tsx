import { lazy, Suspense, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import Heading from '@/sections/Heading'
import NextWord from '@/plots/NextWord'
import { SKILLS } from '@/constants/profile'

const SkillScene = lazy(() => import('@/three/SkillScene'))

const WEBGL = !!document.createElement('canvas').getContext('webgl2')

export default function Skills() {
  const labels = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion() ?? false
  const [active, setActive] = useState(0)
  // The layers take turns until the visitor picks one.
  const [picked, setPicked] = useState(false)

  const choose = (i: number) => {
    setPicked(true)
    setActive(i)
  }

  return (
    <section id="skills" className="band">
      <Heading>Skills</Heading>
      <div className="mt-6 grid items-center gap-x-8 gap-y-10 xl:grid-cols-[1fr_22rem]">
        {WEBGL && (
          <div className="relative -mx-6 h-[27.5rem] sm:mx-0 md:h-[clamp(360px,60svh,600px)]">
            <Suspense fallback={null}>
              <SkillScene
                active={active}
                onSelect={choose}
                onNext={picked ? undefined : () => setActive((a) => (a + 1) % SKILLS.length)}
                labels={labels}
                reduced={reduced}
              />
            </Suspense>
            <div
              ref={labels}
              className="pointer-events-none absolute inset-0 overflow-hidden"
              role="group"
              aria-label="Choose a group of skills"
            >
              {SKILLS.map(({ group }, i) => (
                <div key={group} className="absolute top-0 left-0 w-0">
                  <button
                    type="button"
                    className="skill-label"
                    aria-pressed={i === active}
                    onClick={() => choose(i)}
                  >
                    {group}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* The same skills as text, for screen readers and browsers without 3D. */}
        <div className={WEBGL ? 'sr-only' : 'grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3'}>
          {SKILLS.map(({ group, items }) => (
            <div key={group}>
              <h3 className="font-medium">{group}</h3>
              <ul className="text-muted mt-2 space-y-1">
                {items.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-md">
          <NextWord />
        </div>
      </div>
    </section>
  )
}
