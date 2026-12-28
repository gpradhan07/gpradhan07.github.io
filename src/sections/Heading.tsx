import { motion, MotionConfig } from 'motion/react'
import { usePalette } from '@/lib/theme'

/** A section title, then a thin line that draws itself out and ends in a dot. */
export default function Heading({ children }: { children: string }) {
  const { shade } = usePalette()
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className="flex items-center gap-5 sm:gap-7"
        initial="start"
        whileInView="now"
        viewport={{ once: true, amount: 0.6 }}
      >
        <h2 className="display text-[clamp(2rem,4.5vw,4rem)]">{children}</h2>
        <span className="flex min-w-0 flex-1 items-center" aria-hidden>
          <motion.span
            className="bg-ink/25 h-0.5 flex-1 origin-left"
            variants={{
              start: { scaleX: 0 },
              now: { scaleX: 1, transition: { duration: 0.9, ease: [0.3, 0, 0.2, 1] } },
            }}
          />
          <motion.span
            className="size-2.5 shrink-0 rounded-full"
            style={{ background: shade(0.5) }}
            variants={{
              start: { scale: 0 },
              now: { scale: 1, transition: { type: 'spring', stiffness: 320, damping: 16, delay: 0.75 } },
            }}
          />
        </span>
      </motion.div>
    </MotionConfig>
  )
}
