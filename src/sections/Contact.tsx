import { useEffect, useState } from 'react'
import { LuCheck, LuCopy, LuMail } from 'react-icons/lu'
import Voice from '@/plots/Voice'
import { CONTACT } from '@/constants/profile'
import { LINKS } from '@/lib/links'

export default function Contact() {
  return (
    <section
      id="contact"
      className="band grid min-h-svh items-center gap-x-6 gap-y-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]"
    >
      <div>
        <h2 className="display text-[clamp(3.25rem,8vw,7.5rem)]">Let’s talk</h2>
        {CONTACT.email && (
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4 sm:mt-10">
            <a
              href={`mailto:${CONTACT.email}`}
              className="group flex items-center gap-3 text-[clamp(1rem,5vw,1.15rem)] sm:text-[clamp(1.25rem,2vw,1.75rem)] font-medium sm:gap-4"
            >
              <span className="contact-icon">
                <LuMail aria-hidden />
              </span>
              <span className="underline decoration-1 underline-offset-8 group-hover:decoration-2">
                {CONTACT.email}
              </span>
            </a>
            <CopyButton text={CONTACT.email} />
          </div>
        )}
        <ul className="mt-7 flex flex-wrap gap-x-7 gap-y-4 text-lg">
          {LINKS.map(({ label, url, Icon }) => (
            <li key={label}>
              <a href={url} className="group text-muted hover:text-ink flex items-center gap-3">
                <span className="contact-icon">
                  <Icon aria-hidden />
                </span>
                <span className="underline-offset-4 group-hover:underline">{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="-mx-6 h-[clamp(300px,44svh,420px)] sm:mx-0 lg:h-[min(76svh,680px)]">
        <Voice />
      </div>
    </section>
  )
}

function CopyButton({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    if (state === 'idle') return
    const timer = window.setTimeout(() => setState('idle'), 2000)
    return () => clearTimeout(timer)
  }, [state])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
  }

  return (
    <button type="button" className="btn inline-flex items-center gap-2" onClick={copy}>
      {state === 'copied' ? <LuCheck aria-hidden /> : <LuCopy aria-hidden />}
      <span aria-live="polite">
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Couldn’t copy' : 'Copy email'}
      </span>
    </button>
  )
}
