import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'
import Heading from '@/sections/Heading'
import { CONTACT, JOB, NAME, SKILLS } from '@/constants/profile'
import { usePalette } from '@/lib/theme'

/** Save the PDF as src/assets/resume.pdf and the buttons turn on by themselves. */
const PDF = Object.values(
  import.meta.glob<string>('/src/assets/resume.pdf', {
    eager: true,
    query: '?url&no-inline',
    import: 'default',
  }),
)[0]
const FILE_NAME = `${NAME.replaceAll(' ', '-')}-Resume.pdf`

export default function Resume() {
  return (
    <section
      id="resume"
      className="band grid grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"
    >
      <div className="lg:col-span-2">
        <Heading>Resume</Heading>
      </div>
      <div>
        <p className="display max-w-[15ch] text-[clamp(1.7rem,3.3vw,3.25rem)]">My career so far, on a single page.</p>
        <p className="text-muted mt-5 max-w-[40ch] text-lg leading-snug">
          A PDF to read, save or print. Last updated in December 2026.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 text-lg">
          {PDF ? (
            <>
              <a href={PDF} download={FILE_NAME} className="btn btn-solid inline-flex items-center gap-2.5">
                <DownloadIcon />
                Download PDF
              </a>
              <a href={PDF} target="_blank" rel="noreferrer" className="btn">
                Open in a new tab
              </a>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled
                className="btn btn-solid inline-flex cursor-not-allowed items-center gap-2.5 no-underline! opacity-55"
              >
                <DownloadIcon />
                Download PDF
              </button>
              <span className="text-muted">Coming soon</span>
            </>
          )}
        </div>
      </div>
      <Sheet />
    </section>
  )
}

function DownloadIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="size-[1.1em]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M10 3v9.5M5.8 8.6 10 12.8l4.2-4.2M3.5 16.8h13" />
    </svg>
  )
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const [YEAR, MONTH] = JOB.start.split('-').map(Number)

const line = {
  start: { opacity: 0, y: 10 },
  now: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' as const } },
}

/** A page that leans towards the pointer. Everything on it comes from profile.ts. */
function Sheet() {
  const reduced = useReducedMotion() ?? false
  const { shade } = usePalette()
  // Phones have less room beside the page.
  const fan = window.innerWidth < 640 ? 0.45 : 1
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const spring = { stiffness: 90, damping: 18 }
  const rotateY = useSpring(useTransform(x, [-1, 1], [-20, 4]), spring)
  const rotateX = useSpring(useTransform(y, [-1, 1], [11, -3]), spring)

  return (
    <motion.div
      className="flex justify-center py-4 [perspective:1300px]"
      onPointerMove={(e) => {
        if (reduced || e.pointerType === 'touch') return
        const box = e.currentTarget.getBoundingClientRect()
        x.set(((e.clientX - box.left) / box.width) * 2 - 1)
        y.set(((e.clientY - box.top) / box.height) * 2 - 1)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
      initial={reduced ? false : 'start'}
      whileInView="now"
      viewport={{ once: true, amount: 0.35 }}
      aria-hidden
    >
      <motion.div
        className="relative w-[min(90%,27rem)] [transform-style:preserve-3d]"
        style={{ rotateX, rotateY }}
      >
        {/* Two more pages fan out behind the first. */}
        {[2, 1].map((i) => (
          <motion.div
            key={i}
            className="absolute inset-0 rounded-2xl"
            style={{ background: shade(0.25 + i * 0.25) }}
            variants={{
              start: { rotate: 0, x: 0, z: -i * 30 },
              now: { rotate: i * 3.5 * fan, x: i * 13 * fan, z: -i * 30 },
            }}
            transition={{ type: 'spring', stiffness: 70, damping: 13, delay: 0.25 }}
          />
        ))}
        <motion.div
          className="resume-sheet"
          variants={{ start: {}, now: { transition: { staggerChildren: 0.09, delayChildren: 0.2 } } }}
        >
          <motion.div variants={line}>
            <p className="display text-[1.7rem]">{NAME}</p>
            <p className="text-muted mt-1">{JOB.role}</p>
          </motion.div>
          <motion.div
            className="my-5 h-1.5 origin-left rounded-full"
            style={{
              background: `linear-gradient(to right, ${[0, 0.25, 0.5, 0.75, 1].map(shade).join(', ')})`,
            }}
            variants={{
              start: { scaleX: 0 },
              now: { scaleX: 1, transition: { duration: 0.9, ease: [0.3, 0, 0.2, 1] } },
            }}
          />
          <motion.div variants={line}>
            <p className="font-semibold">Experience</p>
            <p className="mt-1.5 flex flex-wrap justify-between gap-x-4">
              <span>{JOB.company}</span>
              <span className="text-muted">
                {MONTHS[MONTH - 1]} {YEAR} to present
              </span>
            </p>
            <p className="text-muted mt-1">{JOB.areas}</p>
          </motion.div>
          <motion.p variants={line} className="mt-5 font-semibold">
            Skills
          </motion.p>
          {SKILLS.map(({ group, items, resume = items.slice(0, 2) }, i) => (
            <motion.p key={group} variants={line} className="mt-1.5 flex items-baseline gap-2.5">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: shade(0.1 + (i / (SKILLS.length - 1)) * 0.85) }}
              />
              <span className="w-[6.9rem] shrink-0 sm:w-[7.6rem]">{group}</span>
              <span className="text-muted min-w-0">{resume.join(', ')}</span>
            </motion.p>
          ))}
          <motion.p variants={line} className="text-muted mt-6">
            {CONTACT.email}
          </motion.p>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
