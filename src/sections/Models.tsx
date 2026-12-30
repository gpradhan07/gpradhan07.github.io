import { useEffect, useRef } from 'react'
import { animate, useInView, useReducedMotion } from 'motion/react'
import { REPORT, type Sense } from '@/constants/profile'

/** The models of one sense with their results. The one the network has just answered lights up. */
export default function Models({ sense, lit }: { sense: Sense; lit: number | null }) {
  return (
    <ul className="grid gap-4">
      {REPORT.filter((r) => r.sense === sense).map((r, i) => (
        <li key={r.model} className="model-card" data-lit={i === lit || undefined}>
          <div className="min-w-0">
            <h4 className="text-xl leading-tight font-semibold">{r.model}</h4>
            {r.note && <p className="model-note mt-1.5 leading-snug">{r.note}</p>}
            {r.chip !== null && <p className="mt-1.5 leading-snug">{r.chip}% live on the chip</p>}
            {r.facts && <p className="mt-1.5 leading-snug">{r.facts}</p>}
          </div>
          {r.accuracy !== null && <Score value={r.accuracy} approx={r.approx} />}
        </li>
      ))}
    </ul>
  )
}

/** Counts up to the result once, when it first comes into view. */
function Score({ value, approx }: { value: number; approx?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const reduced = useReducedMotion() ?? false
  const digits = Number.isInteger(value) ? 0 : 1

  useEffect(() => {
    const el = ref.current
    if (!el || !seen || reduced) return
    const run = animate(0, value, {
      duration: 1.3,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (v) => {
        el.textContent = v.toFixed(digits)
      },
    })
    return () => {
      run.stop()
      el.textContent = value.toFixed(digits)
    }
  }, [seen, reduced, value, digits])

  const text = `${approx ? '~' : ''}${value}%`
  return (
    <p className="model-score display">
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {approx && '~'}
        <span ref={ref}>{value.toFixed(digits)}</span>
        <small>%</small>
      </span>
    </p>
  )
}
