import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { LuArrowUpRight } from 'react-icons/lu'
import Heading from '@/sections/Heading'
import Timeline from '@/sections/Timeline'
import { usePalette } from '@/lib/theme'
import { APP, CHIP, JOB, LIVE_TEST, REPORT, SENSES, type Sense } from '@/constants/profile'

const NetworkScene = lazy(() => import('@/three/NetworkScene'))

export default function Work() {
  const labels = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion() ?? false
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState<number | null>(null)
  const sense = SENSES[index]

  const choose = (i: number) => {
    setAnswer(null)
    setIndex(i)
  }

  return (
    <section id="experience" className="band">
      <Heading>Experience</Heading>
      <div className="mt-8 flex items-center gap-4 sm:gap-5">
        <span className="logo-tile" aria-hidden>
          <img src={JOB.logo} alt="" width={126} height={128} />
        </span>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <h3 className="display text-[clamp(1.6rem,2.8vw,2.5rem)]">{JOB.company}</h3>
          <a
            href={JOB.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Visit the ${JOB.company} website, opens in a new tab`}
            className="btn group inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            Visit website
            <LuArrowUpRight
              className="size-[1.15em] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </a>
        </div>
      </div>
      <p className="text-muted mt-4 max-w-[46ch] text-lg leading-snug">{JOB.summary}</p>

      <Timeline />

      <div className="mt-10 grid items-center gap-x-10 xl:grid-cols-[1.1fr_1fr]">
        <div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex gap-2" role="group" aria-label="Choose a sense">
              {SENSES.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  className="btn"
                  aria-pressed={i === index}
                  onClick={() => choose(i)}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <p aria-live="polite">{sense.title}</p>
          </div>
          <div className="relative -mx-6 h-[clamp(320px,56svh,560px)] sm:mx-0 sm:mt-12">
            <Suspense fallback={null}>
              <NetworkScene
                key={sense.id}
                outputs={sense.results.length}
                labels={labels}
                reduced={reduced}
                onAnswer={setAnswer}
              />
            </Suspense>
            <div ref={labels} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
              {sense.results.map((name, i) => (
                <div key={name} className="absolute top-0 left-0 w-0">
                  <span className={`output-label ${i === answer ? 'is-active' : ''}`}>{name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <Report active={sense.id} reduced={reduced} />
      </div>

      <Chip />
      <App />
    </section>
  )
}

/** The chip behind the models: four published figures, each in plain words. */
function Chip() {
  return (
    <div className="mt-16">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <h3 className="display text-[clamp(1.5rem,2.4vw,2.1rem)]">{CHIP.name}</h3>
        <a
          href={CHIP.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`${CHIP.name} product page, opens in a new tab`}
          className="btn group inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          Product page
          <LuArrowUpRight
            className="size-[1.15em] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden
          />
        </a>
      </div>
      <p className="text-muted mt-3 max-w-[64ch] text-lg leading-snug text-pretty">
        {CHIP.summary}
        {SHOW_CHIP && LIVE_TEST && ` ${LIVE_TEST}`}
      </p>
      <dl className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2 xl:grid-cols-4">
        {CHIP.specs.map(({ value, label, text }) => (
          <div key={label} className="border-ink/25 flex flex-col border-t pt-4">
            <dt className="order-2 mt-1 font-semibold">{label}</dt>
            <dd className="display order-1 text-[clamp(1.75rem,2.6vw,2.4rem)] whitespace-nowrap">{value}</dd>
            <dd className="text-muted order-3 mt-2 leading-relaxed">{text}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

/** The mobile app that shows the models live. */
function App() {
  const { shade } = usePalette()
  return (
    <div className="mt-16">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <h3 className="display text-[clamp(1.5rem,2.4vw,2.1rem)]">{APP.name}</h3>
        {APP.url && (
          <a
            href={APP.url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Get ${APP.name}, opens in a new tab`}
            className="btn group inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            Get the app
            <LuArrowUpRight
              className="size-[1.15em] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden
            />
          </a>
        )}
      </div>
      <p className="mt-3 text-lg font-medium">{APP.where}</p>
      <p className="text-muted mt-2 max-w-[64ch] text-lg leading-snug text-pretty">{APP.summary}</p>
      <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2" aria-label="Built with">
        {APP.tools.map((tool, i, all) => (
          <li key={tool} className="flex items-center gap-2">
            <span
              className="size-2.5 rounded-full"
              style={{ background: shade(0.1 + (i / (all.length - 1)) * 0.8) }}
              aria-hidden
            />
            {tool}
          </li>
        ))}
      </ul>
    </div>
  )
}

const SHOW_ACCURACY = REPORT.some((r) => r.accuracy !== null)
const SHOW_CHIP = REPORT.some((r) => r.chip !== null)

function Score({ value, approx }: { value: number | null; approx?: boolean }) {
  if (value === null) return <span aria-label="Not available">–</span>
  return `${approx ? '~' : ''}${value}%`
}

function change(accuracy: number | null, chip: number | null) {
  if (accuracy === null || chip === null) return null
  const points = Math.round((chip - accuracy) * 10) / 10
  if (points === 0) return 'No change'
  return `${points > 0 ? '+' : '\u2212'}${Math.abs(points)} pts`
}

/**
 * Each model with its accuracy, and the live on-chip figure once there is one.
 * A border surrounds the models of the chosen sense and slides when it changes.
 */
function Report({ active, reduced }: { active: Sense; reduced: boolean }) {
  const { shade } = usePalette()
  const table = useRef<HTMLTableElement>(null)
  const [frame, setFrame] = useState<{ y: number; height: number } | null>(null)

  useLayoutEffect(() => {
    const el = table.current
    if (!el) return
    const measure = () => {
      const rows = el.querySelectorAll(`[data-sense="${active}"] tr`)
      if (!rows.length) return setFrame(null)
      const top = el.getBoundingClientRect().top
      const y = rows[0].getBoundingClientRect().top - top
      setFrame({ y, height: rows[rows.length - 1].getBoundingClientRect().bottom - top - y })
    }
    measure()
    // Rows grow when their text wraps on a narrower screen.
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [active])

  const cell = 'pr-3 py-4 text-right sm:px-4 sm:text-lg font-medium whitespace-nowrap'
  const head = 'pr-3 py-3 text-right sm:px-4 font-medium'
  return (
    <div className="mt-10 xl:mt-0">
      <div className="relative overflow-x-auto">
        {frame && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 rounded-2xl border-2"
            style={{ borderColor: shade(0.5) }}
            initial={false}
            animate={frame}
            transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 220, damping: 32 }}
          />
        )}
        <table ref={table} className="w-full border-collapse text-left tabular-nums">
          <caption className="sr-only">{SHOW_ACCURACY || SHOW_CHIP ? 'Model accuracy' : 'Models'}</caption>
          <thead>
            <tr className="border-ink/25 border-b">
              <th scope="col" className="px-3 py-3 font-medium sm:px-4">
                Model
              </th>
              {!SHOW_ACCURACY && !SHOW_CHIP && (
                <th scope="col" className={head}>
                  Input
                </th>
              )}
              {SHOW_ACCURACY && (
                <th scope="col" className={head}>
                  Accuracy
                </th>
              )}
              {SHOW_CHIP && (
                <th scope="col" className={head}>
                  On chip
                </th>
              )}
              {SHOW_ACCURACY && SHOW_CHIP && (
                <th scope="col" className={`${head} hidden sm:table-cell`}>
                  Change
                </th>
              )}
            </tr>
          </thead>
          {SENSES.map(({ id }) => (
            <tbody key={id} data-sense={id} className="before:block before:h-3 before:content-['']">
              {REPORT.filter((r) => r.sense === id).map((r) => (
                <tr
                  key={r.model}
                  className={`border-ink/10 border-b transition-opacity last:border-b-0 ${r.sense === active ? '' : 'opacity-65'}`}
                >
                  <th scope="row" className="px-3 py-4 leading-tight font-medium sm:px-4">
                    {r.model}
                    {r.note && <span className="text-muted mt-1 block text-sm font-normal">{r.note}</span>}
                    {r.facts && <span className="mt-1 block text-sm font-normal">{r.facts}</span>}
                  </th>
                  {!SHOW_ACCURACY && !SHOW_CHIP && (
                    <td className="text-muted py-4 pr-3 text-right sm:px-4">
                      {r.sense === 'audio' ? 'Audio' : 'Motion'}
                    </td>
                  )}
                  {SHOW_ACCURACY && (
                    <td className={cell}>
                      <Score value={r.accuracy} approx={r.approx} />
                    </td>
                  )}
                  {SHOW_CHIP && (
                    <td className={cell}>
                      <Score value={r.chip} approx={r.approx} />
                    </td>
                  )}
                  {SHOW_ACCURACY && SHOW_CHIP && (
                    <td className={`${cell} hidden sm:table-cell`}>
                      {change(r.accuracy, r.chip) ?? <span aria-label="Not available">–</span>}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  )
}
