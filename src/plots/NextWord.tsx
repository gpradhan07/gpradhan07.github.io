import Plot, { type Draw } from '@/plots/Plot'

/** Made-up chances, most likely word first. That word joins the sentence. */
type Step = [word: string, chance: number][]
const SENTENCES: { start: string[]; steps: Step[] }[] = [
  {
    start: ['Small', 'models'],
    steps: [
      [
        ['can', 62],
        ['will', 18],
        ['often', 12],
        ['now', 8],
      ],
      [
        ['run', 47],
        ['learn', 28],
        ['hear', 15],
        ['fit', 10],
      ],
      [
        ['on', 71],
        ['inside', 14],
        ['without', 9],
        ['near', 6],
      ],
      [
        ['tiny', 44],
        ['small', 27],
        ['most', 18],
        ['cheap', 11],
      ],
      [
        ['chips', 58],
        ['devices', 26],
        ['sensors', 11],
        ['phones', 5],
      ],
    ],
  },
  {
    start: ['Good', 'data'],
    steps: [
      [
        ['makes', 51],
        ['beats', 24],
        ['gives', 15],
        ['keeps', 10],
      ],
      [
        ['every', 38],
        ['a', 29],
        ['the', 20],
        ['any', 13],
      ],
      [
        ['model', 68],
        ['answer', 15],
        ['chart', 10],
        ['team', 7],
      ],
      [
        ['better', 74],
        ['smarter', 13],
        ['faster', 8],
        ['simpler', 5],
      ],
    ],
  },
]

/** Seconds for one word, and when in that time it is picked and moves up. */
const STEP = 2.4
const PICK = 0.9
const FLY = 1.45
const LAND = 1.95
const LENGTHS = SENTENCES.map((s) => (s.steps.length + 1) * STEP)
const TOTAL = LENGTHS.reduce((a, b) => a + b)

const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3

const draw: Draw = (ctx, w, h, t, _pointer, colors) => {
  let time = t % TOTAL
  let s = 0
  while (time >= LENGTHS[s]) time -= LENGTHS[s++]
  const { start, steps } = SENTENCES[s]
  const raw = Math.floor(time / STEP)
  const finished = raw >= steps.length
  const step = Math.min(raw, steps.length - 1)
  const now = finished ? STEP : time - step * STEP

  // Where every word of the sentence will sit, wrapped to the width.
  const big = Math.min(30, Math.max(23, w / 12))
  const sentence = (px: number) => `650 ${px}px Geist, sans-serif`
  const line = big * 1.3
  ctx.font = sentence(big)
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  const space = ctx.measureText(' ').width
  let x = 0
  let y = big * 0.75
  const places = [...start, ...steps.map(([[word]]) => word)].map((word) => {
    const width = ctx.measureText(word).width
    if (x > 0 && x + width > w) {
      x = 0
      y += line
    }
    const place = { word, x, y, width }
    x += width + space
    return place
  })

  const landed = start.length + step + (now >= LAND ? 1 : 0)
  ctx.fillStyle = colors.ink
  places.slice(0, landed).forEach((p) => ctx.fillText(p.word, p.x, p.y))
  // The gap the next word will fill.
  const gap = places[landed]
  if (gap) {
    ctx.fillStyle = colors.shade(0.55)
    ctx.beginPath()
    ctx.roundRect(gap.x, gap.y + big * 0.56, gap.width, 3, 1.5)
    ctx.fill()
  }

  const top = big * 1.5 + line + 26
  const row = Math.min(58, (h - top) / 4)
  const bar = Math.min(16, row * 0.32)
  steps[step].forEach(([word, chance], i) => {
    const at = top + row * i
    const won = i === 0 && now >= PICK
    const seen = ease((now - i * 0.07) / 0.5)
    const text = at + (row - bar) * 0.42
    ctx.globalAlpha = seen * (now >= PICK && i > 0 ? 0.55 : 1)
    ctx.font = `${won ? 650 : 500} 17px Geist, sans-serif`
    ctx.fillStyle = colors.ink
    ctx.textAlign = 'left'
    ctx.fillText(word, 0, text)
    ctx.textAlign = 'right'
    ctx.fillText(`${Math.round(chance * seen)}%`, w, text)
    const base = at + row - bar - 4
    ctx.fillStyle = colors.faint
    ctx.beginPath()
    ctx.roundRect(0, base, w, bar, bar / 2)
    ctx.fill()
    ctx.fillStyle = won ? '#fde725' : colors.shade(0.2 + 0.18 * i)
    ctx.beginPath()
    ctx.roundRect(0, base, Math.max(bar, (w * chance * seen) / 100), bar, bar / 2)
    ctx.fill()
    ctx.globalAlpha = 1
  })

  // The chosen word travels from its row up into the sentence.
  if (now > FLY && now < LAND && gap) {
    const k = ease((now - FLY) / (LAND - FLY))
    const from = top + (row - bar) * 0.42
    ctx.textAlign = 'left'
    ctx.font = sentence(17 + (big - 17) * k)
    ctx.fillStyle = colors.ink
    ctx.fillText(gap.word, gap.x * k, from + (gap.y - from) * k)
  }
}

export default function NextWord() {
  return (
    <figure>
      <Plot
        draw={draw}
        label="Example of a language model writing a sentence by picking the most likely next word"
        className="h-[320px] sm:h-[350px]"
      />
      <figcaption className="text-muted mt-4">Example: a language model picks the next word</figcaption>
    </figure>
  )
}
