import type { IconType } from 'react-icons'
import { LuDatabase, LuMapPin } from 'react-icons/lu'
import { LOCATION, ROLE } from '@/constants/site'

function MetaBlock({
  icon: Icon,
  line1,
  line2,
}: {
  icon: IconType
  line1: string
  line2: string
}) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <Icon className="text-accent h-4 w-4 shrink-0" aria-hidden />
      <p className="text-primary text-[10px] font-bold tracking-[0.18em] uppercase sm:text-[11px]">
        {line1}
      </p>
      <p className="text-secondary text-[10px] font-light tracking-[0.18em] uppercase sm:text-[11px]">
        {line2}
      </p>
    </div>
  )
}

export default function HeroMeta() {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-8 flex items-start justify-between gap-4 px-6 sm:px-10 lg:px-14">
      <MetaBlock icon={LuMapPin} line1={LOCATION.line1} line2={LOCATION.line2} />
      <MetaBlock icon={LuDatabase} line1={ROLE.line1} line2={ROLE.line2} />
    </div>
  )
}
