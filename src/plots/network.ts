import { poolHeight, tone, type Grid, type Model, type Moment, type Stage } from '@/lib/cnn'
import type { Palette } from '@/lib/theme'
import { rgb } from '@/lib/viridis'

type Box = { x: number; y: number; w: number; h: number }
type Point = [x: number, y: number]
export type Pictures = { input: HTMLCanvasElement; maps: HTMLCanvasElement[]; pooled: HTMLCanvasElement[] }[]

/** Narrower than this, the diagram breaks into two rows. index.css sets the matching height. */
const WIDE = 560
const YELLOW = '#fde725'
const AXES = ['X', 'Y', 'Z']

/** A grid of values as a tiny picture, one pixel for each value. */
function picture({ rows, cols, values }: Grid, lift: Palette['lift'], level: (v: number) => number) {
  const canvas = document.createElement('canvas')
  canvas.width = cols
  canvas.height = rows
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(cols, rows)
  values.forEach((v, i) => image.data.set([...rgb(lift(0.04 + 0.94 * level(v))), 255], i * 4))
  ctx.putImageData(image, 0, 0)
  return canvas
}

export const paintAll = (model: Model, lift: Palette['lift']): Pictures =>
  model.samples.map((s) => ({
    input: picture(s.input, lift, (v) => v / 9),
    maps: s.maps.map((m, f) => picture(m, lift, (v) => tone(v / model.tops[f]))),
    pooled: s.pooled.map((m, f) => picture(m, lift, (v) => tone(v / model.tops[f]))),
  }))

/** Where everything sits, for a wide screen in one row and for a phone in two. */
function layout(w: number, flat: boolean) {
  const wide = w >= WIDE
  const u = wide ? w / 660 : Math.min(1, w / 340)
  const top = wide ? 158 : 126
  const low = wide ? top : 384
  const stack = (x: number, size: number, step: number): Box[] => {
    // The sensor maps have one row each, so they stack as strips.
    const [dy, h] = flat ? [size === 0 ? 0 : 18, 14] : [step, size]
    const tall = h + dy * 5
    return Array.from({ length: 6 }, (_, i) => ({
      x: (x + i * step) * u,
      y: top + (i * dy - tall / 2) * u,
      w: size * u,
      h: h * u,
    }))
  }
  const side = wide ? 112 : 92
  return {
    wide,
    u,
    top,
    low,
    input: { x: 0, y: top - (side / 2) * u, w: side * u, h: side * u },
    conv: wide ? stack(146, 88, 6) : stack(118, 74, 5),
    pool: wide ? stack(294, 50, 6) : stack(246, 46, 5),
    bar: { x: (wide ? 405 : 34) * u, tall: 172 * u, lean: 11 * u, thick: 11 * u },
    hidden: (wide ? 462 : 122) * u,
    out: (wide ? 532 : 200) * u,
    // Titles and sizes above and below each part.
    sizes: wide ? 262 : 214,
    lowSizes: wide ? 262 : 484,
    titles: wide ? 12 : 10,
    lowTitles: wide ? 12 : 264,
  }
}

export function drawNetwork(
  ctx: CanvasRenderingContext2D,
  w: number,
  colors: Palette,
  model: Model,
  pictures: Pictures,
  which: number,
  now: Moment,
  answers: string[],
) {
  const sample = model.samples[which]
  const pics = pictures[which]
  const { input, maps, pooled } = sample
  const signal = input.rows === 3
  const at = layout(w, signal)
  const { u } = at
  const size = Math.max(12, Math.min(15, 14 * u))
  // Large phones keep the size and centre the diagram.
  ctx.translate(at.wide ? 0 : (w - 340 * u) / 2, 0)
  const order: Stage[] = ['input', 'conv', 'pool', 'flat', 'dense', 'output']
  const reached = (s: Stage) => order.indexOf(now.stage) >= order.indexOf(s)

  const line = (points: Point[], color: string, width: number, dash: number[] = []) => {
    ctx.setLineDash(dash)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    points.forEach(([x, y]) => ctx.lineTo(x, y))
    ctx.stroke()
    ctx.setLineDash([])
  }
  const frame = (b: Box, color: string, width: number) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.strokeRect(b.x, b.y, b.w, b.h)
  }
  const text = (s: string, x: number, y: number, bold: boolean, color: string, align: CanvasTextAlign = 'center') => {
    ctx.font = `${bold ? 650 : 500} ${size}px Geist, sans-serif`
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillStyle = color
    ctx.fillText(s, x, y)
  }
  /** The name of a part, a curly brace over it and its size underneath. */
  const part = (title: string, detail: string, from: number, to: number, on: boolean, low = false) => {
    const y = low ? at.lowTitles : at.titles
    const mid = (from + to) / 2
    text(title, mid, y, on, on ? colors.ink : colors.muted)
    const [a, b] = [y + 27, y + 15]
    const c = (a + b) / 2
    ctx.strokeStyle = on ? colors.ink : colors.muted
    ctx.lineWidth = on ? 1.6 : 1
    ctx.beginPath()
    ctx.moveTo(from, a)
    ctx.quadraticCurveTo(from, c, from + 6, c)
    ctx.lineTo(mid - 6, c)
    ctx.quadraticCurveTo(mid, c, mid, b)
    ctx.quadraticCurveTo(mid, c, mid + 6, c)
    ctx.lineTo(to - 6, c)
    ctx.quadraticCurveTo(to, c, to, a)
    ctx.stroke()
    if (detail) text(detail, mid, low ? at.lowSizes : at.sizes, false, colors.muted)
  }
  const windowIn = (b: Box, g: Grid, row: number, col: number, h: number, wide: number): Box => ({
    x: b.x + (col / g.cols) * b.w,
    y: b.y + (row / g.rows) * b.h,
    w: (wide / g.cols) * b.w,
    h: (h / g.rows) * b.h,
  })
  /** Dashed lines from a window to the one cell it produces. */
  const project = (from: Box, to: Box) => {
    for (const y of [0, 1]) {
      line([[from.x + from.w, from.y + from.h * y], [to.x, to.y + to.h * y]], colors.ink, 1.2, [4, 3])
    }
    for (const b of [from, to]) {
      frame(b, colors.paper, 4)
      frame(b, colors.ink, 2)
    }
  }
  const sheets = (boxes: Box[], grids: Grid[], images: HTMLCanvasElement[], filled: number) => {
    ctx.imageSmoothingEnabled = false
    // The first map is drawn last, in front of the others.
    boxes.forEach((b, i) => {
      const n = boxes.length - 1 - i
      const { rows, cols } = grids[n]
      ctx.fillStyle = colors.paper
      ctx.fillRect(b.x, b.y, b.w, b.h)
      const done = Math.min(rows * cols, Math.floor(filled))
      const full = Math.floor(done / cols)
      const rest = done % cols
      if (full) ctx.drawImage(images[n], 0, 0, cols, full, b.x, b.y, b.w, (full / rows) * b.h)
      if (rest) {
        ctx.drawImage(images[n], 0, full, rest, 1, b.x, b.y + (full / rows) * b.h, (rest / cols) * b.w, b.h / rows)
      }
      frame(b, colors.dark ? 'rgb(244 244 245 / 0.55)' : 'rgb(27 10 42 / 0.55)', 1)
    })
  }

  // Input: a spectrogram, or the raw signal of the three axes.
  const box = at.input
  if (signal) {
    const lane = box.h / 3
    for (let a = 0; a < 3; a++) {
      const mid = box.y + lane * (a + 0.5)
      if (a) line([[box.x, box.y + lane * a], [box.x + box.w, box.y + lane * a]], colors.faint, 1)
      const trace = Array.from({ length: input.cols }, (_, c): Point => [
        box.x + ((c + 0.5) / input.cols) * box.w,
        mid - (input.values[a * input.cols + c] / 9) * lane * 0.44,
      ])
      ctx.lineJoin = 'round'
      line(trace, colors.shade([0.25, 0.5, 0.72][a]), 2)
      ctx.globalAlpha = 0.85
      text(AXES[a], box.x + 9, box.y + lane * a + 11, true, colors.muted)
      ctx.globalAlpha = 1
    }
    frame(box, colors.muted, 1)
  } else {
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(pics.input, box.x, box.y, box.w, box.h)
  }

  // Lines that join the parts, under everything else.
  const front = at.conv[5]
  const pooledFront = at.pool[5]
  const { bar } = at
  const barTop: Point = [bar.x - bar.lean, at.low - bar.tall / 2]
  const barEnd: Point = [bar.x + bar.lean, at.low + bar.tall / 2]
  if (at.wide) {
    const back = at.pool[0]
    line([[back.x + back.w, back.y], barTop], colors.faint, 1.2, [4, 3])
    line([[pooledFront.x + pooledFront.w, pooledFront.y + pooledFront.h], barEnd], colors.faint, 1.2, [4, 3])
  }

  sheets(at.conv, maps, pics.maps, now.conv.filled)
  sheets(at.pool, pooled, pics.pooled, now.pool.filled)

  if (now.stage === 'conv') {
    const { row, col } = now.conv
    project(windowIn(box, input, row, col, 3, 3), windowIn(front, maps[0], row, col, 1, 1))
  }
  if (now.stage === 'pool') {
    const h = poolHeight(maps[0])
    const { row, col } = now.pool
    project(windowIn(front, maps[0], row * h, col * 2, h, 2), windowIn(pooledFront, pooled[0], row, col, 1, 1))
  }

  // Flatten: the pooled maps laid out as one long, leaning line of values.
  const CELLS = 26
  const spot = (k: number): Point => [
    barTop[0] + (barEnd[0] - barTop[0]) * k,
    barTop[1] + (barEnd[1] - barTop[1]) * k,
  ]
  const values = pooled.flatMap((p, f) => p.values.map((v) => tone(v / model.tops[f])))
  const each = values.length / CELLS
  for (let i = 0; i < CELLS; i++) {
    const [x, y] = spot(i / CELLS)
    const [x2, y2] = spot((i + 1) / CELLS)
    ctx.beginPath()
    ctx.moveTo(x - bar.thick / 2, y)
    ctx.lineTo(x + bar.thick / 2, y)
    ctx.lineTo(x2 + bar.thick / 2, y2)
    ctx.lineTo(x2 - bar.thick / 2, y2)
    ctx.closePath()
    const known = reached('flat') && i < now.flat * CELLS
    ctx.fillStyle = known
      ? colors.shade(0.04 + 0.94 * Math.max(...values.slice(Math.floor(i * each), Math.floor((i + 1) * each))))
      : colors.paper
    ctx.fill()
    ctx.strokeStyle = colors.muted
    ctx.lineWidth = 0.8
    ctx.stroke()
  }

  // Fully connected: every value reaches every neuron, and those reach each answer.
  const middle = sample.hidden.map((_, i): Point => [at.hidden, at.low + (i - 2.5) * 28 * u])
  const ends = answers.map((_, i): Point => [at.out, at.low + (i - 1) * 46 * u])
  const winner = sample.scores.indexOf(Math.max(...sample.scores))
  const wire = (a: Point, b: Point, strength: number, grown: number) => {
    line([a, b], colors.faint, 0.8)
    if (grown <= 0 || strength < 0.05) return
    const e = Math.min(1, grown)
    ctx.globalAlpha = 0.25 + 0.75 * strength
    line([a, [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]], colors.shade(0.55), 0.8 + 1.4 * strength)
    ctx.globalAlpha = 1
  }
  const strong = Math.max(...sample.hidden)
  middle.forEach((m, i) => {
    for (let k = 0; k < 7; k++) {
      const [x, y] = spot((k + 0.5) / 7)
      wire([x + bar.thick / 2, y], m, sample.hidden[i] / strong, now.dense * 2)
    }
    ends.forEach((e, a) => {
      wire(m, e, i % answers.length === a ? sample.hidden[i] / strong : 0, now.dense * 2 - 1)
    })
  })
  const circle = ([x, y]: Point, r: number, fill: string, edge: string) => {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = fill
    ctx.fill()
    ctx.strokeStyle = edge
    ctx.lineWidth = 1.4
    ctx.stroke()
  }
  middle.forEach((m, i) => {
    circle(m, 9 * u, now.dense >= 0.5 ? colors.shade(0.04 + (0.8 * sample.hidden[i]) / strong) : colors.paper, colors.muted)
  })
  ends.forEach((e, a) => {
    const won = a === winner && now.stage === 'output'
    circle(e, (won ? 10 + 2 * now.output : 10) * u, won ? YELLOW : colors.paper, won ? colors.ink : colors.muted)
    text(answers[a], e[0] + 17 * u, e[1], won, won ? colors.ink : colors.muted, 'left')
  })

  // On a phone, an arrow leads from the first row to the second.
  if (!at.wide) {
    const x = pooledFront.x + pooledFront.w / 2
    const y = at.sizes + 11
    const tip = at.lowTitles - 11
    line([[x, y], [x, y + 12], [bar.x, y + 12], [bar.x, tip]], colors.muted, 1.2, [4, 3])
    line([[bar.x - 4, tip - 5], [bar.x, tip], [bar.x + 4, tip - 5]], colors.muted, 1.2)
  }

  const cells = (g: Grid) => `${g.rows} × ${g.cols}`
  const span = (boxes: Box[]): [number, number] => [boxes[0].x, boxes[5].x + boxes[5].w]
  part(signal ? 'Raw signal' : 'Spectrogram', cells(input), box.x + 1, box.x + box.w, now.stage === 'input')
  part('Convolution', `${cells(maps[0])} × 6`, ...span(at.conv), now.stage === 'conv')
  part('Max pooling', `${cells(pooled[0])} × 6`, ...span(at.pool), now.stage === 'pool')
  part('Flatten', `${values.length}`, bar.x - 17 * u, bar.x + 17 * u, now.stage === 'flat', true)
  part('Fully connected', '', at.hidden - 9 * u, at.out + 10 * u, now.stage === 'dense', true)
  const names = at.out + 17 * u
  part('Output', '', names, names + 104 * Math.min(u, 1.05), now.stage === 'output', true)
}
