import { useMemo, type CSSProperties } from 'react'
import { useReveal } from '../hooks/useReveal'
import { useLineSplit, type Token } from '../hooks/useLineSplit'
import { renderWords } from '../lib/renderWords'

export type TitleSegment = { text: string; em?: boolean }

type SectionHeadingProps = {
  eyebrow?: string
  title: TitleSegment[]
  titleId: string
  titleClassName?: string
}

function toTokens(segments: TitleSegment[]): Token[] {
  return segments.flatMap(segment =>
    segment.text
      .split(/\s+/)
      .filter(Boolean)
      .map(word => ({ word, em: Boolean(segment.em) })),
  )
}

export function SectionHeading({
  eyebrow,
  title,
  titleId,
  titleClassName,
}: SectionHeadingProps) {
  const [ref, revealed] = useReveal<HTMLElement>(0.25)
  const tokens = useMemo(() => toTokens(title), [title])
  const { lines, setProbe } = useLineSplit(tokens, revealed)
  const headingClass = [titleClassName, lines ? 'is-split' : ''].filter(Boolean).join(' ')

  return (
    <header ref={ref} className={revealed ? 'sec-head is-revealed' : 'sec-head'}>
      <div className="sec-kicker">
        {eyebrow && <p className="label">{eyebrow}</p>}
      </div>
      <div className="sec-head-text">
        <h2 id={titleId} className={headingClass || undefined}>
          {lines
            ? lines.map((line, index) => (
                <span key={index}>
                  <span className="line">
                    <span className="line-inner" style={{ '--l': index } as CSSProperties}>
                      {renderWords(line)}
                    </span>
                  </span>
                  {index < lines.length - 1 ? ' ' : null}
                </span>
              ))
            : tokens.map((token, index) => (
                <span key={index}>
                  <span
                    ref={setProbe(index)}
                    style={{ display: 'inline-block' }}
                  >
                    {token.word}
                  </span>
                  {index < tokens.length - 1 ? ' ' : null}
                </span>
              ))}
        </h2>
      </div>
    </header>
  )
}
