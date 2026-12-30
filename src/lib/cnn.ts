import type { Sense } from '@/constants/profile'

/**
 * The worked example under Experience: a small convolutional network whose
 * numbers are really calculated in the browser. The inputs are made up to look
 * like each kind of signal. It is an illustration, not one of the real models.
 */
export type Grid = { rows: number; cols: number; values: number[] }
export type Sample = {
  input: Grid
  /** One map for each filter, after ReLU. */
  maps: Grid[]
  pooled: Grid[]
  /** Six middle neurons and one score for each answer. */
  hidden: number[]
  scores: number[]
  /** Cells worth stopping at while the filter and the pooling window move. */
  convStops: number[]
  poolStops: number[]
}
export type Model = { filters: number[][]; tops: number[]; samples: Sample[] }

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const noise = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return s - Math.floor(s)
}
const bump = (x: number, at: number, width: number) => Math.exp(-(((x - at) / width) ** 2))
const grid = (rows: number, cols: number, value: (r: number, c: number) => number): Grid => ({
  rows,
  cols,
  values: Array.from({ length: rows * cols }, (_, i) => value(Math.floor(i / cols), i % cols)),
})

/** Loudness 0 to 9. Time runs right and pitch runs up, as in a spectrogram. */
const spectrogram = (seed: number, energy: (pitch: number, time: number) => number) =>
  grid(24, 24, (r, c) => clamp(Math.round(9 * energy(23 - r, c) + noise(seed + r * 24 + c) * 1.6), 0, 9))
/** Motion on three axes, -9 to 9, over 32 readings. */
const motion = (seed: number, axis: (a: number, time: number) => number) =>
  grid(3, 32, (r, c) => clamp(Math.round(axis(r, c) + (noise(seed + r * 32 + c) - 0.5) * 1.6), -9, 9))

/** One input for each answer, in the order the answers are listed. */
const INPUTS: Record<Sense, Grid[]> = {
  audio: [
    // Two short syllables.
    spectrogram(1, (p, t) => {
      const first = bump(t, 7, 2.8) * (bump(p, 3, 1.4) + 0.9 * bump(p, 9 + (t - 7) * 0.6, 1.3) + 0.6 * bump(p, 17, 1.4))
      const second = bump(t, 16, 3) * (bump(p, 5, 1.4) + 0.9 * bump(p, 13 - (t - 16) * 0.7, 1.3) + 0.5 * bump(p, 19, 1.3))
      return first + second
    }),
    // A longer phrase whose pitch bands glide.
    spectrogram(900, (p, t) => {
      const loud = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.55 + 0.4))
      const glide = Math.sin(t / 3.2)
      return loud * (bump(p, 4 + glide * 1.6, 1.3) + 0.95 * bump(p, 11 + glide * 4, 1.4) + 0.55 * bump(p, 19 - glide * 2, 1.2))
    }),
    // Silence, then a steady voice.
    spectrogram(1800, (p, t) => {
      const on = 1 / (1 + Math.exp(-(t - 8) * 1.6))
      return on * [2, 6, 10, 14, 18].reduce((sum, h, i) => sum + (1 - i * 0.14) * bump(p, h + Math.sin(t) * 0.25, 0.95), 0)
    }),
  ],
  sensor: [
    // One quick flick there and back.
    motion(1, (a, t) => [8, -6, 4][a] * (bump(t, 13, 2.2) - 0.9 * bump(t, 19, 2.4))),
    // Walking: the same swing again and again.
    motion(300, (a, t) => [5, 7, 4][a] * Math.sin(t * 0.95 + a * 1.1)),
    // Still, a hard knock, then still in a new position.
    motion(600, (a, t) => [9, -9, 8][a] * bump(t, 16, 1.3) + (t > 17 ? [-3, 4, -5][a] : [1, -1, 3][a])),
  ],
}

const FILTERS: Record<Sense, number[][]> = {
  audio: [
    [-1, -1, -1, 2, 2, 2, -1, -1, -1],
    [-1, 2, -1, -1, 2, -1, -1, 2, -1],
    [2, -1, -1, -1, 2, -1, -1, -1, 2],
    [-1, -1, 2, -1, 2, -1, 2, -1, -1],
    [-1, 0, 1, -1, 0, 1, -1, 0, 1],
    [1, 1, 1, 0, 0, 0, -1, -1, -1],
  ],
  sensor: [
    [-1, 2, -1, 1, -2, 1, -1, 2, -1],
    [-1, 0, 1, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, -1, 0, 1, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, -1, 0, 1],
    [1, 0, -1, 1, 0, -1, 1, 0, -1],
    [1, 1, 1, 0, 0, 0, -1, -1, -1],
  ],
}

export const CONV_STOPS = 4
export const POOL_STOPS = 3

export const dot = (a: number[], b: number[]) => a.reduce((sum, v, i) => sum + v * b[i], 0)

/** Lifts the weaker values of a filter map a little, so its pattern can be seen. */
export const tone = (v: number) => v ** 0.65

/** The values under a window whose top left corner is at `row`, `col`. */
export const patch = (g: Grid, row: number, col: number, h: number, w: number) =>
  Array.from({ length: h * w }, (_, i) => g.values[(row + Math.floor(i / w)) * g.cols + col + (i % w)])

const convolve = (g: Grid, filter: number[]) =>
  grid(g.rows - 2, g.cols - 2, (r, c) => Math.max(0, dot(patch(g, r, c, 3, 3), filter)))

/** Pools 2 × 2, or 1 × 2 when the map has a single row. */
export const poolHeight = (map: Grid) => Math.min(2, map.rows)
const pool = (g: Grid) => {
  const h = poolHeight(g)
  return grid(g.rows / h, g.cols / 2, (r, c) => Math.max(...patch(g, r * h, c * 2, h, 2)))
}

/** The strongest cell in each of `count` equal parts, so every stop shows something. */
const strongest = ({ values }: Grid, count: number) =>
  Array.from({ length: count }, (_, k) => {
    const from = Math.floor((k * values.length) / count)
    const part = values.slice(from, Math.floor(((k + 1) * values.length) / count))
    return from + part.indexOf(Math.max(...part))
  })

export function buildModel(sense: Sense): Model {
  const filters = FILTERS[sense]
  const seen = INPUTS[sense].map((input) => {
    const maps = filters.map((f) => convolve(input, f))
    return { input, maps, pooled: maps.map(pool) }
  })
  const tops = filters.map((_, f) => Math.max(1, ...seen.flatMap((s) => s.maps[f].values)))

  // Each answer looks for what sets its own example apart from the average one.
  const flat = seen.map((s) => s.pooled.map((p, f) => p.values.map((v) => v / tops[f])))
  const apart = flat.map((s) =>
    s.map((part, f) => part.map((v, i) => v - flat.reduce((sum, o) => sum + o[f][i], 0) / flat.length)),
  )
  const match = (weights: number[][], values: number[][], half: number) =>
    weights.reduce((sum, w, f) => (f % 2 === half ? sum + dot(w, values[f]) : sum), 0)
  const samples = seen.map((s, n) => {
    const hidden = [0, 1].flatMap((half) =>
      apart.map((w) => Math.max(0, match(w, apart[n], half) / match(w, w, half))),
    )
    const scores = apart.map((_, a) => Math.max(0, 5 * (hidden[a] + hidden[a + apart.length])))
    return {
      ...s,
      hidden,
      scores,
      convStops: strongest(s.maps[0], CONV_STOPS),
      poolStops: strongest(s.pooled[0], POOL_STOPS),
    }
  })
  return { filters, tops, samples }
}

/* The timeline of one run, in seconds. */
const GLIDE = 0.55
const STOP = 1.6
const REST = 0.5
const CONV = 1
const POOL = CONV + CONV_STOPS * STOP + REST
const FLAT = POOL + POOL_STOPS * STOP + REST
const DENSE = FLAT + 1.4
const OUT = DENSE + 1.4
export const LENGTH = OUT + 3.6

export type Stage = 'input' | 'conv' | 'pool' | 'flat' | 'dense' | 'output'
/** `filled` counts finished cells; `row` and `col` say where the window is. */
export type Scan = { filled: number; row: number; col: number; stop: number }
export type Moment = { stage: Stage; conv: Scan; pool: Scan; flat: number; dense: number; output: number }

const ease = (t: number) => {
  const x = clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

function scan(time: number, stops: number[], { rows, cols }: Grid): Scan {
  const cells = rows * cols
  const k = clamp(Math.floor(time / STOP), 0, stops.length)
  const from = k === 0 ? 0 : stops[k - 1]
  const to = k < stops.length ? stops[k] : cells - 1
  const e = ease((time - k * STOP) / (k < stops.length ? GLIDE : REST))
  const mix = (a: number, b: number) => a + (b - a) * e
  return {
    filled: time < 0 ? 0 : mix(from, to) + 1,
    row: mix(Math.floor(from / cols), Math.floor(to / cols)),
    col: mix(from % cols, to % cols),
    // The written calculation changes as the window arrives.
    stop: clamp(e > 0.6 ? k : k - 1, 0, stops.length - 1),
  }
}

export function momentAt(clock: number, sample: Sample): Moment {
  const t = clamp(clock, 0, LENGTH)
  const stage: Stage =
    t < CONV ? 'input' : t < POOL ? 'conv' : t < FLAT ? 'pool' : t < DENSE ? 'flat' : t < OUT ? 'dense' : 'output'
  return {
    stage,
    conv: scan(t - CONV, sample.convStops, sample.maps[0]),
    pool: scan(t - POOL, sample.poolStops, sample.pooled[0]),
    flat: ease((t - FLAT) / 1.1),
    dense: clamp((t - DENSE) / 1.3, 0, 1),
    output: ease((t - OUT) / 0.5),
  }
}
