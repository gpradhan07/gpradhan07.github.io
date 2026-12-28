import { motion, useReducedMotion } from 'motion/react'
import { JOB } from '@/constants/profile'
import { usePalette } from '@/lib/theme'

/** Months from the start of the job to a year-month. */
const since = (date: string) => {
  const [year, month] = JOB.start.split('-').map(Number)
  const [y, m] = date.split('-').map(Number)
  return (y - year) * 12 + m - month
}

/** Time at the company, step by step, from the start month to today. It grows by itself. */
export default function Timeline() {
  const reduced = useReducedMotion() ?? false
  const { shade } = usePalette()
  const now = new Date()
  const months = since(`${now.getFullYear()}-${now.getMonth() + 1}`)
  const place = (date: string) => (since(date) / months) * 100
  const total = `${Math.floor(months / 12)}+ years`
  const first = Number(JOB.start.slice(0, 4))
  const years = Array.from({ length: now.getFullYear() - first }, (_, i) => first + 1 + i)
    .map((y) => ({ y, at: place(`${y}-1`) }))
    // Leave out a year that would sit under either end.
    .filter(({ at }) => at > 4 && at < 97)

  return (
    <div className="mt-10">
      {/* Wide screens: every step stands on the bar where it happened. The first two
          are only three months apart, so this needs plenty of width. */}
      <ol className="relative mr-2.5 hidden h-16 xl:block">
        {JOB.steps.map((s, i) => (
          <li
            key={s.label}
            className={`absolute bottom-0 pb-3 leading-tight whitespace-nowrap ${i ? 'border-ink/30 border-l pl-2.5' : ''}`}
            style={{ left: `${place(s.month)}%` }}
          >
            <span className="block text-lg font-medium">{s.label}</span>
            <span className="text-muted">{s.shown}</span>
          </li>
        ))}
        <li className="absolute -right-2.5 bottom-0 pb-3 text-right leading-tight">
          <span className="block text-lg font-medium">Present</span>
          <span className="text-muted">{total}</span>
        </li>
      </ol>
      <motion.div
        className="relative mr-2.5"
        initial={reduced ? false : 'start'}
        whileInView="now"
        viewport={{ once: true, amount: 0.8 }}
        aria-hidden
      >
        <motion.div
          className="h-2 origin-left rounded-full"
          style={{
            background: `linear-gradient(to right, ${[0, 0.2, 0.4, 0.6, 0.8, 1].map(shade).join(', ')})`,
          }}
          variants={{ start: { scaleX: 0 }, now: { scaleX: 1 } }}
          transition={{ duration: 1.4, ease: [0.3, 0, 0.2, 1] }}
        />
        {JOB.steps.slice(1).map((s) => (
          <span
            key={s.label}
            className="bg-paper border-ink absolute top-1 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px]"
            style={{ left: `${place(s.month)}%` }}
          />
        ))}
        <motion.div
          className="absolute inset-x-0 top-0 h-2"
          variants={{ start: { x: '-100%' }, now: { x: 0 } }}
          transition={{ duration: 1.4, ease: [0.3, 0, 0.2, 1] }}
        >
          <span className="bg-ink absolute top-1/2 right-0 size-6 translate-x-1/2 -translate-y-1/2 rounded-full" />
          <span className="absolute top-1/2 right-0 size-4 translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fde725]" />
        </motion.div>
        <div className="text-muted relative h-9">
          {years.map(({ y, at }) => (
            <span key={y} className="absolute top-0 -translate-x-1/2 text-center" style={{ left: `${at}%` }}>
              <span className="bg-ink/25 mx-auto block h-2.5 w-px" />
              {y}
            </span>
          ))}
        </div>
      </motion.div>
      {/* Smaller screens: the same steps as a short list. */}
      <ol className="mt-4 flex flex-col gap-x-10 gap-y-1.5 sm:flex-row sm:flex-wrap xl:hidden">
        {JOB.steps.map((s) => (
          <li key={s.label} className="flex items-baseline gap-3">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: shade(place(s.month) / 100) }}
              aria-hidden
            />
            <span className="text-muted w-20 shrink-0 sm:w-auto">{s.shown}</span>
            <span className="font-medium">{s.label}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
