import type { IconType } from 'react-icons'
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6'
import { LuPhone } from 'react-icons/lu'
import { CONTACT } from '@/constants/profile'

const ALL: { label: string; url: string; Icon: IconType }[] = [
  { label: 'GitHub', url: CONTACT.github, Icon: FaGithub },
  { label: 'LinkedIn', url: CONTACT.linkedin, Icon: FaLinkedinIn },
  {
    label: CONTACT.phone,
    url: CONTACT.phone && `tel:${CONTACT.phone.replaceAll(' ', '')}`,
    Icon: LuPhone,
  },
]
/** Where to find you. Anything left empty in profile.ts is not shown. */
export const LINKS = ALL.filter(({ url }) => url)
