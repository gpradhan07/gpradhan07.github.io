import { useState } from 'react'
import { LuArrowUpRight } from 'react-icons/lu'
import CnnDiagram from '@/sections/CnnDiagram'
import Heading from '@/sections/Heading'
import Models from '@/sections/Models'
import Timeline from '@/sections/Timeline'
import { usePalette } from '@/lib/theme'
import { APP, CHIP, JOB, LIVE_TEST, REPORT, SENSES } from '@/constants/profile'

export default function Work() {
  const [index, setIndex] = useState(0)
  const sense = SENSES[index]
  /** The answer the network has just reached. */
  const [lit, setLit] = useState<number | null>(null)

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

      <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-3">
        <h3 className="display text-[clamp(1.75rem,3vw,2.6rem)]">Models I built</h3>
        <div className="flex gap-2" role="group" aria-label="Choose a sense">
          {SENSES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className="btn"
              aria-pressed={i === index}
              onClick={() => {
                setIndex(i)
                setLit(null)
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <p className="text-muted mt-2 text-lg">Accuracy of each model, and what the figure measures</p>
      {/* Results come first on a phone. On a wide screen the network leads into them. */}
      <div className="mt-8 grid items-center gap-x-10 gap-y-12 xl:grid-cols-[1.1fr_1fr]">
        <div className="xl:order-last">
          <Models sense={sense.id} lit={lit} />
        </div>
        <CnnDiagram key={sense.id} sense={sense.id} answers={sense.results} onAnswer={setLit} />
      </div>

      <App />
      <Chip />
    </section>
  )
}

/** The mobile app that shows the models live. */
function App() {
  const { shade } = usePalette()
  return (
    <div className="mt-20 grid items-center gap-x-14 gap-y-10 lg:grid-cols-[1fr_auto]">
      <div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <h3 className="display text-[clamp(1.75rem,3vw,2.6rem)]">{APP.name}</h3>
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
      <ul className="phones">
        {APP.screens.map(({ src, alt, caption }) => (
          <li key={src}>
            <img src={src} alt={alt} width={540} height={1173} loading="lazy" decoding="async" />
            <p>{caption}</p>
          </li>
        ))}
      </ul>
    </div>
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
        {REPORT.some((r) => r.chip !== null) && LIVE_TEST && ` ${LIVE_TEST}`}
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
