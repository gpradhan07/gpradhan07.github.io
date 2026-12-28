import { lazy, Suspense, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { STAGES } from '@/constants/profile'
import type { Counts, PipelineControls } from '@/three/PipelineScene'

const PipelineScene = lazy(() => import('@/three/PipelineScene'))

export default function Pipeline() {
  const labels = useRef<HTMLDivElement>(null)
  const controls = useRef<PipelineControls>({ gate: true, corruptNext: 0 })
  const reduced = useReducedMotion() ?? false
  const [gate, setGate] = useState(true)
  const [selected, setSelected] = useState(1)
  const [counts, setCounts] = useState<Counts>({
    served: 0,
    wrong: 0,
    quarantined: 0,
    health: 1,
  })

  const toggle = () => {
    controls.current.gate = !gate
    setGate(!gate)
  }

  return (
    <section id="pipeline" className="band bg-loss-pipeline text-ink">
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr] lg:items-end">
        <h2 className="display text-[clamp(2.4rem,6.4vw,6.2rem)]">Try to break my pipeline</h2>
        <p className="max-w-[46ch] text-lg leading-snug font-medium">
          Click a moving record to corrupt it. Then switch the validation gate off and watch what the model
          learns. This is a simulation, running in your browser.
        </p>
      </div>

      <div className="relative -mx-6 mt-6 h-[clamp(420px,62svh,680px)] sm:-mx-10">
        <Suspense fallback={null}>
          <PipelineScene
            controls={controls}
            labels={labels}
            selected={selected}
            reduced={reduced}
            onSelect={setSelected}
            onCounts={setCounts}
          />
        </Suspense>
        <div ref={labels} className="pointer-events-none absolute inset-0 overflow-hidden">
          {STAGES.map((s, i) => (
            <div key={s.id} className="absolute top-0 left-0 w-0">
              <button
                type="button"
                className="stage-label"
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
              >
                {s.label}
              </button>
            </div>
          ))}
          <div className="absolute top-0 left-0 w-0">
            <span className="stage-label pointer-events-none">Quarantine</span>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="btn btn-solid"
              onClick={() => {
                controls.current.corruptNext = Math.min(5, controls.current.corruptNext + 3)
              }}
            >
              Corrupt the next 3 records
            </button>
            <button type="button" className="btn" role="switch" aria-checked={gate} onClick={toggle}>
              Validation gate: {gate ? 'on' : 'off'}
            </button>
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 tabular-nums sm:grid-cols-4">
            {(
              [
                ['Good predictions', counts.served],
                ['Wrong predictions', counts.wrong],
                ['Quarantined', counts.quarantined],
                ['Model health', `${Math.round(counts.health * 100)}%`],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse justify-end">
                <dt className="text-sm font-medium">{k}</dt>
                <dd className="text-4xl font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="border-ink border-t-2 pt-3 lg:min-h-36" aria-live="polite">
          <h3 className="text-xl font-semibold">{STAGES[selected].label}</h3>
          <p className="mt-1 max-w-[46ch] text-lg leading-snug">{STAGES[selected].text}</p>
        </div>
      </div>
    </section>
  )
}
