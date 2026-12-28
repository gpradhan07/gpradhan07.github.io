import Plot, { rand, type Draw } from '@/plots/Plot'

const ROWS = 30
const STEPS = 110

/** Rows of a sound wave seen in perspective, louder near the cursor. */
const draw: Draw = (ctx, w, h, t, pointer, colors) => {
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  const top = h * 0.3
  const floor = h * 0.93
  for (let r = 0; r < ROWS; r++) {
    // Far rows are narrower, closer together and lower.
    const near = (r / (ROWS - 1)) ** 1.35
    const base = top + (floor - top) * near
    const half = w * (0.3 + 0.18 * near)
    const tall = h * (0.2 + 0.14 * near)
    const drift = t * 0.9 - r * 0.22
    const loud = 0.5 + 0.3 * Math.sin(drift * 1.3) + 0.2 * Math.sin(drift * 2.9 + 1)
    const tint = ctx.createLinearGradient(w / 2 - half, 0, w / 2 + half, 0)
    ctx.beginPath()
    for (let i = 0; i <= STEPS; i++) {
      const u = (i / STEPS) * 2 - 1
      const x = w / 2 + u * half
      const wave =
        Math.sin(u * 7 + drift * 1.7) * 0.5 +
        Math.sin(u * 13 - drift * 2.3 + rand(r) * 0.8) * 0.32 +
        Math.sin(u * 23 + drift * 3.1 + rand(r + 40) * 1.4) * 0.18
      let level = Math.exp(-(u * u) / 0.16) * loud * wave * wave * 1.5
      if (pointer) {
        const d = ((x - pointer.x) / (w * 0.09)) ** 2 + ((base - pointer.y - h * 0.08) / (h * 0.12)) ** 2
        level += 0.5 * Math.exp(-d) * (0.75 + 0.25 * Math.sin(t * 9 - d * 2))
      }
      level = Math.tanh(level)
      ctx.lineTo(x, base - level * tall)
      if (i % 3 === 0) tint.addColorStop(i / STEPS, colors.shade(0.08 + Math.min(0.8, level * 1.25)))
    }
    // Filled with the page colour, so each row hides the ones behind it.
    ctx.fillStyle = colors.paper
    ctx.fill()
    ctx.strokeStyle = tint
    ctx.lineWidth = 1.4 + near * 1.6
    ctx.stroke()
  }
}

export default function Voice() {
  return <Plot draw={draw} label="A sound wave rippling like a voice" className="h-full" />
}
