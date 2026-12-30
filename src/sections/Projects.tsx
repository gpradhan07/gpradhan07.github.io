import { FaGithub } from 'react-icons/fa6'
import Carousel from '@/sections/Carousel'
import Heading from '@/sections/Heading'
import { PROJECTS } from '@/constants/profile'
import { usePalette } from '@/lib/theme'

type Project = (typeof PROJECTS)[number]

/** Finished projects get a full row with their pictures; the others share a row below. */
export default function Projects() {
  const ready = PROJECTS.filter((p) => p.url)
  const planned = PROJECTS.filter((p) => !p.url)
  return (
    <section id="projects" className="band">
      <Heading>Projects</Heading>
      {PROJECTS.length === 0 && <p className="text-muted mt-6 text-lg">Coming soon</p>}
      {ready.map((p) => (
        <article
          key={p.name}
          className="mt-10 grid grid-cols-[minmax(0,1fr)] items-center gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]"
        >
          <Details project={p} />
          {p.pictures && (
            <div className="order-first min-w-0 lg:order-none">
              <Carousel slides={p.pictures} label={`Pictures of ${p.name}`} />
            </div>
          )}
        </article>
      ))}
      {planned.length > 0 && (
        <div className="mt-20 grid gap-x-14 gap-y-12 md:grid-cols-2">
          {planned.map((p) => (
            <article key={p.name}>
              <Details project={p} />
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

function Details({ project: p }: { project: Project }) {
  const { shade } = usePalette()
  return (
    <div className="max-w-xl">
      <h3 className="display text-[clamp(1.6rem,2.8vw,2.5rem)]">{p.name}</h3>
      {p.where && <p className="mt-2 text-lg font-medium">{p.where}</p>}
      <p className="text-muted mt-3 text-lg leading-snug text-pretty">{p.summary}</p>
      {p.result && <p className="mt-3 text-lg font-medium">{p.result}</p>}
      {p.tools && (
        <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2" aria-label={`Built with, ${p.name}`}>
          {p.tools.map((tool, i, all) => (
            <li key={tool} className="flex items-center gap-2">
              <span
                className="size-2.5 rounded-full"
                style={{ background: shade(0.1 + (i / Math.max(1, all.length - 1)) * 0.8) }}
                aria-hidden
              />
              {tool}
            </li>
          ))}
        </ul>
      )}
      {p.url ? (
        <div className="mt-6 flex flex-wrap gap-3 text-lg">
          <a
            href={p.url}
            target="_blank"
            rel="noreferrer"
            className="btn btn-solid"
            aria-label={`Try it live: ${p.name}`}
          >
            Try it live
          </a>
          {p.code && (
            <a
              href={p.code}
              target="_blank"
              rel="noreferrer"
              className="btn inline-flex items-center gap-2.5"
              aria-label={`View code: ${p.name} on GitHub`}
            >
              <FaGithub aria-hidden />
              View code
            </a>
          )}
        </div>
      ) : (
        <p className="mt-4 font-medium">Coming soon, with a live link</p>
      )}
    </div>
  )
}
