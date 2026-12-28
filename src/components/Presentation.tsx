import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { profile } from '../data/profile'
import { useReveal } from '../hooks/useReveal'
import { useLineSplit, type Token } from '../hooks/useLineSplit'
import { renderWords } from '../lib/renderWords'
import { SectionHeading, type TitleSegment } from './SectionHeading'
import { Marcadores } from './Marcadores'
import './presentation.css'

/* "a página de abertura de um trabalho acadêmico": manifesto, áreas de interesse e a citação em letreiro */

const title: TitleSegment[] = [{ text: 'Um percurso acadêmico' }, { text: 'em construção.', em: true }]

/* aspas retas do texto viram tipográficas: a de abertura é a grande, pendurada na margem */
const quoteText = profile.presentation.quote.replace(/^"|"$/g, '')
const quoteWords = quoteText.split(' ')
/* o trecho final ("a voz de quem…") ganha o grifo e vira a segunda linha do letreiro */
const finalStart = Math.max(0, quoteWords.indexOf('voz') - 1)
const finalPhrase = quoteWords.slice(finalStart).join(' ').replace(/[.”]+$/, '')
const fullPhrase = `“${quoteText}”`

/* trecho do manifesto destacado em rubi (o texto não muda, só a cor) */
const HIGHLIGHT = 'o conhecimento jurídico é uma ferramenta de transformação'

function manifestoTokens(copy: string): Token[] {
  const words = copy.split(/\s+/).filter(Boolean)
  const start = copy.indexOf(HIGHLIGHT)
  if (start < 0) return words.map(word => ({ word, em: false }))
  const before = copy.slice(0, start).split(/\s+/).filter(Boolean).length
  const length = HIGHLIGHT.split(/\s+/).length
  return words.map((word, index) => ({ word, em: index >= before && index < before + length }))
}

/* atrasos que encurtam (0, 70, 120, 157, 183…): uma onda, não um metrônomo */
const waveDelay = (index: number) => Math.round((70 * (1 - 0.72 ** index)) / (1 - 0.72))

function Manifesto() {
  const [ref, revealed] = useReveal<HTMLParagraphElement>(0.3)
  const tokens = useMemo(() => manifestoTokens(profile.presentation.copy), [])
  const { lines, setProbe } = useLineSplit(tokens, revealed)
  const classes = ['apres-manifesto', lines ? 'is-split' : '', revealed ? 'is-in' : '']

  return (
    <p ref={ref} className={classes.filter(Boolean).join(' ')}>
      {lines
        ? lines.map((line, index) => (
            <span key={index}>
              <span className="line">
                <span className="line-inner" style={{ '--d': `${waveDelay(index)}ms` } as CSSProperties}>
                  {renderWords(line)}
                </span>
              </span>
              {index < lines.length - 1 ? ' ' : null}
            </span>
          ))
        : tokens.map((token, index) => (
            <span key={index}>
              <span ref={setProbe(index)} style={{ display: 'inline-block' }}>
                {token.em ? <em>{token.word}</em> : token.word}
              </span>
              {index < tokens.length - 1 ? ' ' : null}
            </span>
          ))}
    </p>
  )
}

/* o letreiro passa exatamente uma vez: começa perto da margem esquerda e termina com o fim da frase à vista */
function useMarqueeRange() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const marquee = ref.current
    const one = marquee?.querySelector<HTMLElement>('.mq-1 > span')
    if (!marquee || !one) return
    const set = () => {
      const width = one.getBoundingClientRect().width
      const viewport = document.documentElement.clientWidth
      marquee.style.setProperty('--mq-from', `${viewport * 0.06}px`)
      marquee.style.setProperty('--mq-to', `${-(width - viewport * 0.9)}px`)
    }
    set()
    const observer = new ResizeObserver(set)
    observer.observe(one)
    window.addEventListener('resize', set)
    document.fonts?.ready.then(set)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', set)
    }
  }, [])
  return ref
}

export function Presentation() {
  const marqueeRef = useMarqueeRange()

  return (
    <section className="section presentation" id="apresentacao" aria-labelledby="presentation-title">
      <div className="wrap grid">
        <SectionHeading
          eyebrow="Apresentação"
          title={title}
          titleId="presentation-title"
        />

        <div className="apres-body">
          <Manifesto />
        </div>

        <Marcadores />
      </div>

      <div className="quote-band" data-surface="ruby">
        {/* o letreiro: cópias decorativas da citação, escondidas do leitor de tela */}
        <div className="band-marquee" ref={marqueeRef} aria-hidden="true">
          <div className="mq mq-1">
            {[0, 1].map(i => (
              <span key={i}>
                {fullPhrase}
                <b> · </b>
              </span>
            ))}
          </div>
          <div className="mq mq-2">
            {[0, 1, 2].map(i => (
              <span key={i}>
                {finalPhrase}
                <b> · </b>
              </span>
            ))}
          </div>
        </div>
        {/* a citação de verdade: lida pelo leitor de tela e mostrada no celular e com movimento reduzido */}
        <div className="wrap">
          <blockquote className="band-quote">
            <span className="band-mark" aria-hidden="true">
              “
            </span>
            {quoteWords.slice(0, finalStart).map((word, index) => (
              <span key={index}>
                <span className="ink-word" style={{ '--w': index } as CSSProperties}>
                  {word}
                </span>{' '}
              </span>
            ))}
            <span className="band-grifo">
              {quoteWords.slice(finalStart).map((word, offset) => {
                const index = finalStart + offset
                const last = index === quoteWords.length - 1
                return (
                  <span key={index}>
                    <span className="ink-word ink-final" style={{ '--w': index } as CSSProperties}>
                      {word}
                      {last ? '”' : null}
                    </span>
                    {last ? null : ' '}
                  </span>
                )
              })}
            </span>
          </blockquote>
        </div>
      </div>
    </section>
  )
}
