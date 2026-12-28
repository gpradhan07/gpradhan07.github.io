import Embedding from '@/plots/Embedding'
import Heading from '@/sections/Heading'
import { PROJECTS } from '@/constants/profile'
import { usePalette } from '@/lib/theme'

export default function Projects() {
  const { shade } = usePalette()
  return (
    <section id="projects" className="band grid gap-x-10 gap-y-6 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <Heading>Projects</Heading>
        {PROJECTS.length === 0 ? (
          <p className="text-muted mt-6 text-lg">Coming soon</p>
        ) : (
          <ul className="mt-8 max-w-xl space-y-10">
            {PROJECTS.map((p) => (
              <li key={p.name}>
                <h3 className="display text-[clamp(1.6rem,2.8vw,2.5rem)]">
                  {p.url ? (
                    <a href={p.url} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                      {p.name}
                    </a>
                  ) : (
                    p.name
                  )}
                </h3>
                {p.where && <p className="mt-2 text-lg font-medium">{p.where}</p>}
                <p className="text-muted mt-3 text-lg leading-snug text-pretty">{p.summary}</p>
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
                {!p.url && <p className="mt-4 font-medium">Coming soon, with a live link</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
      {/* Stays beside the list while the projects scroll past. */}
      <div>
        <div className="lg:sticky lg:top-[18svh]">
          <Embedding />
        </div>
      </div>
    </section>
  )
}
