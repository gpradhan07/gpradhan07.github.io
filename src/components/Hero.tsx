import CodeCard from '@/components/CodeCard'
import HeroMeta from '@/components/HeroMeta'
import HeroGreeting from '@/components/HeroGreeting'
import { HERO_EYEBROW } from '@/constants/site'

export default function Hero() {
  return (
    <section
      id="home"
      // `pb-36` reserves room for the absolutely-positioned meta strip, so a
      // short viewport pushes the card up rather than overlapping it.
      className="relative flex min-h-svh scroll-mt-24 flex-col justify-center px-6 pt-24 pb-28 sm:px-10 lg:px-14"
    >
      <div className="mx-auto w-full max-w-5xl">
        <p className="text-accent text-[11px] font-medium tracking-[0.25em] uppercase sm:text-xs">
          {HERO_EYEBROW.join(' // ')}
        </p>

        <div className="mt-5">
          <HeroGreeting />
        </div>

        <div className="mt-6">
          <CodeCard />
        </div>
      </div>

      <HeroMeta />
    </section>
  )
}
