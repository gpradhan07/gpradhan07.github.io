import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import { LuPause, LuPlay } from 'react-icons/lu'
import { buildModel, dot, LENGTH, momentAt, patch, poolHeight, tone, type Model, type Stage } from '@/lib/cnn'
import { usePalette } from '@/lib/theme'
import { rgb } from '@/lib/viridis'
import { drawNetwork, paintAll } from '@/plots/network'
import Plot, { type Draw } from '@/plots/Plot'
import type { Sense } from '@/constants/profile'

type View = { which: number; stage: Stage; stop: number }
type Lift = (t: number) => number

const signed = (n: number) => (n < 0 ? `\u2212${-n}` : `${n}`)

/** The heat colour of a value from 0 to 1, with the text colour that reads best on it. */
function heat(t: number, lift: Lift): CSSProperties {
  const [r, g, b] = rgb(lift(0.04 + t * 0.94))
  const [x, y, z] = [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
  const light = 0.2126 * x + 0.7152 * y + 0.0722 * z
  return { background: `rgb(${r} ${g} ${b})`, color: light > 0.2 ? '#1b0a2a' : '#ffffff', borderColor: 'transparent' }
}

type Props = {
  sense: Sense
  answers: string[]
  /** Told which answer won, and null once the next run starts. */
  onAnswer: (answer: number | null) => void
}

/**
 * A small convolutional network at work, from the raw input to the answer, with
 * the calculation of the current step written out below it.
 */
export default function CnnDiagram({ sense, answers, onAnswer }: Props) {
  const model = useMemo(() => buildModel(sense), [sense])
  const { lift } = usePalette()
  const pictures = useMemo(() => paintAll(model, lift), [model, lift])
  const reduced = useReducedMotion() ?? false
  const [paused, setPaused] = useState(false)
  const clock = useRef({ time: 0, last: 0 })
  const [view, setView] = useState<View>({ which: 0, stage: 'input', stop: 0 })

  const draw = useCallback<Draw>(
    (ctx, w, _h, t, _pointer, colors) => {
      const c = clock.current
      // Time spent off screen or paused does not count.
      if (!paused) c.time += Math.min(0.1, Math.max(0, t - c.last))
      c.last = t
      const which = reduced ? 0 : Math.floor(c.time / LENGTH) % model.samples.length
      const now = momentAt(reduced ? LENGTH : c.time % LENGTH, model.samples[which])
      drawNetwork(ctx, w, colors, model, pictures, which, now, answers)
      const stop = now.stage === 'conv' ? now.conv.stop : now.stage === 'pool' ? now.pool.stop : 0
      setView((v) => (v.which === which && v.stage === now.stage && v.stop === stop ? v : { which, stage: now.stage, stop }))
    },
    [model, pictures, answers, paused, reduced],
  )

  const answer = view.stage === 'output' ? view.which : null
  useEffect(() => onAnswer(answer), [answer, onAnswer])

  const kind = sense === 'audio' ? 'a spectrogram of sound' : 'the raw X, Y and Z signal of a motion sensor'
  return (
    <div className="cnn">
      <Plot
        draw={draw}
        className="cnn-plot"
        label={`Animated example of a convolutional neural network. It reads ${kind}, then goes through convolution, max pooling, flattening and a fully connected layer to choose one answer: ${answers.join(', ')}.`}
      />
      <div className="calc" aria-hidden>
        <Calculation view={view} model={model} answers={answers} lift={lift} />
      </div>
      <div className="mt-4 flex items-center gap-3">
        {!reduced && (
          <button
            type="button"
            className="btn grid size-9 shrink-0 place-items-center p-0!"
            onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Play the example' : 'Pause the example'}
          >
            {paused ? <LuPlay aria-hidden /> : <LuPause aria-hidden />}
          </button>
        )}
        <p className="text-muted text-sm">A simplified example with made-up input</p>
      </div>
    </div>
  )
}

/** The numbers behind the current step. */
function Calculation({ view, model, answers, lift }: { view: View; model: Model; answers: string[]; lift: Lift }) {
  const { which, stage, stop } = view
  const { input, maps, pooled, scores, convStops, poolStops } = model.samples[which]
  const top = model.tops[0]

  if (stage === 'input' || stage === 'conv') {
    const cell = convStops[stop]
    const seen = patch(input, Math.floor(cell / maps[0].cols), cell % maps[0].cols, 3, 3)
    const filter = model.filters[0]
    const total = dot(seen, filter)
    return (
      <>
        <div className="calc-row">
          <Cards title="Input">
            {seen.map((v, i) => (
              <Card key={i} style={input.rows === 3 ? undefined : heat(v / 9, lift)}>
                {signed(v)}
              </Card>
            ))}
          </Cards>
          <span className="calc-sign">×</span>
          <Cards title="Filter">
            {filter.map((v, i) => (
              <Card key={i}>{signed(v)}</Card>
            ))}
          </Cards>
          <span className="calc-sign">=</span>
          <Cards title="Result" columns={1}>
            <Card big style={heat(tone(Math.max(0, total) / top), lift)}>
              {Math.max(0, total)}
            </Card>
          </Cards>
        </div>
        <p className="calc-text">
          {seen.map((v, i) => (
            <span key={i}>
              {i > 0 && ' + '}
              <span className="whitespace-nowrap">
                {signed(v)}×{signed(filter[i])}
              </span>
            </span>
          ))}{' '}
          <b className="whitespace-nowrap">= {signed(total)}</b>
        </p>
      </>
    )
  }

  if (stage === 'pool') {
    const cell = poolStops[stop]
    const h = poolHeight(maps[0])
    const { cols } = pooled[0]
    const seen = patch(maps[0], Math.floor(cell / cols) * h, (cell % cols) * 2, h, 2)
    const most = Math.max(...seen)
    return (
      <>
        <div className="calc-row">
          <Cards title={`${h} × 2 window`} columns={2}>
            {seen.map((v, i) => (
              <Card key={i} style={heat(tone(v / top), lift)} dim={v !== most}>
                {v}
              </Card>
            ))}
          </Cards>
          <span className="calc-sign">→</span>
          <Cards title="Largest" columns={1}>
            <Card big style={heat(tone(most / top), lift)}>
              {most}
            </Card>
          </Cards>
        </div>
        <p className="calc-text">
          Only the largest value is kept: max({seen.join(', ')}) <b className="whitespace-nowrap">= {most}</b>
        </p>
      </>
    )
  }

  if (stage === 'flat') {
    const { rows, cols } = pooled[0]
    return (
      <p className="calc-text text-xl!">
        {rows} × {cols} × 6 maps <b className="whitespace-nowrap">= {rows * cols * 6} values in one line</b>
      </p>
    )
  }

  const best = Math.max(...scores)
  const done = stage === 'output'
  return (
    <ul className="calc-scores">
      {answers.map((name, i) => (
        <li key={name} data-won={(done && scores[i] === best) || undefined}>
          <span>{name}</span>
          <span className="calc-bar">
            <i style={{ transform: `scaleX(${done ? scores[i] / best : 0})` }} />
          </span>
          <b>{done ? scores[i].toFixed(1) : '–'}</b>
        </li>
      ))}
    </ul>
  )
}

function Cards({ title, columns = 3, children }: { title: string; columns?: number; children: ReactNode }) {
  return (
    <div className="text-center">
      <div className="calc-grid" style={{ '--n': columns } as CSSProperties}>
        {children}
      </div>
      <p className="text-muted mt-2 text-sm whitespace-nowrap">{title}</p>
    </div>
  )
}

function Card({ children, style, dim, big }: { children: ReactNode; style?: CSSProperties; dim?: boolean; big?: boolean }) {
  return (
    <span className="calc-card" style={style} data-dim={dim || undefined} data-big={big || undefined}>
      {children}
    </span>
  )
}
