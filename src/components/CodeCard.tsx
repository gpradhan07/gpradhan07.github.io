import type { ReactNode } from 'react'
import { CODE_CARD } from '@/constants/site'

/* GitHub Dark token colours, defined as `--color-code-*` in index.css. */
type TokenProps = { children: ReactNode }

const Kw = ({ children }: TokenProps) => (
  <span className="text-code-keyword">{children}</span>
)
const Fn = ({ children }: TokenProps) => (
  <span className="text-code-fn">{children}</span>
)
const Cls = ({ children }: TokenProps) => (
  <span className="text-code-class">{children}</span>
)
const Str = ({ children }: TokenProps) => (
  <span className="text-code-string">{children}</span>
)
const Num = ({ children }: TokenProps) => (
  <span className="text-code-number">{children}</span>
)
const Com = ({ children }: TokenProps) => (
  <span className="text-code-comment">{children}</span>
)
const Slf = ({ children }: TokenProps) => (
  <span className="text-code-self">{children}</span>
)

export default function CodeCard() {
  const { filename, className, bases, docstring, role, base, years, mission } =
    CODE_CARD

  return (
    <div className="border-border bg-surface/80 w-full max-w-2xl overflow-hidden rounded-xl border backdrop-blur-sm">
      <div className="border-border flex items-center gap-2 border-b px-4 py-2.5">
        <span className="bg-dot-red h-3 w-3 rounded-full" />
        <span className="bg-dot-amber h-3 w-3 rounded-full" />
        <span className="bg-dot-green h-3 w-3 rounded-full" />
        <span className="text-code-comment ml-2 font-mono text-xs">
          {filename}
        </span>
      </div>

      {/* Long lines scroll rather than wrap — wrapped Python reads as broken. */}
      <pre className="text-code-text overflow-x-auto px-4 py-3.5 font-mono text-[11px] leading-[1.65] sm:px-5 sm:text-[12.5px]">
        <code>
          <Kw>from</Kw> education <Kw>import</Kw> <Cls>ComputerScience</Cls>
          {'\n'}
          {'\n'}
          <Kw>class</Kw> <Cls>{className}</Cls>(
          {bases.map((item, index) => (
            <span key={item}>
              {index > 0 && ', '}
              <Cls>{item}</Cls>
            </span>
          ))}
          ):{'\n'}
          {'    '}
          <Str>{'"""'}</Str>
          {'\n'}
          {docstring.map((line) => (
            <span key={line}>
              {'    '}
              <Str>{line}</Str>
              {'\n'}
            </span>
          ))}
          {'    '}
          <Str>{'"""'}</Str>
          {'\n'}
          {'\n'}
          {'    '}
          <Kw>def</Kw> <Fn>__init__</Fn>(<Slf>self</Slf>):{'\n'}
          {'        '}
          <Slf>self</Slf>.role = <Str>&quot;{role}&quot;</Str>
          {'\n'}
          {'        '}
          <Slf>self</Slf>.base = <Str>&quot;{base}&quot;</Str>
          {'\n'}
          {'        '}
          <Slf>self</Slf>.exp = <Num>{years}</Num>{' '}
          <Com># years of experience</Com>
          {'\n'}
          {'\n'}
          {'    '}
          <Kw>def</Kw> <Fn>mission</Fn>(<Slf>self</Slf>) -&gt; <Cls>str</Cls>:
          {'\n'}
          {'        '}
          <Kw>return</Kw> <Str>&quot;{mission}&quot;</Str>
        </code>
      </pre>
    </div>
  )
}
