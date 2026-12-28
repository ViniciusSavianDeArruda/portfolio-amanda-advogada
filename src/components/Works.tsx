import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { animate, LazyMotion, m, useInView, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { entries, entryMeta, groupLabels, type Category, type Entry } from '../data/entries'
import { profile } from '../data/profile'
import { useViewer } from './viewerContext'
import './works.css'
import { EASE_OUT, loadFeatures } from '../lib/motion'

/*
  03 Percurso — "o Diário Oficial do percurso": o título numa linha, como o nome de um jornal,
  uma linha de apoio com o grifo e os números que rolam, a manchete (o trabalho acadêmico)
  e as notas por tipo em colunas. A atividade com mais fotos vira a reportagem do fim do grupo.
*/


const TITLE = 'Estudos e vivências'

function useOpenPhotos() {
  const viewer = useViewer()
  return (entry: Entry, trigger: HTMLElement, index = 0) =>
    viewer.open({ photos: entry.photos, index, type: entry.type, title: entry.title, meta: entryMeta(entry), trigger })
}


const yearOf = (entry: Entry) => Number(entry.period.match(/\d{4}/)?.[0] ?? 0)
/* do mais antigo ao mais recente; o que não tem ano ("Ao longo da graduação") vai por último */
const byTime = (a: Entry, b: Entry) => (yearOf(a) || 9999) - (yearOf(b) || 9999)
const years = entries.map(yearOf).filter(Boolean)
const span = years.length ? `${Math.min(...years)}–${Math.max(...years)}` : ''

function Foto({ entry, sizes, className, index = 0 }: { entry: Entry; sizes: string; className?: string; index?: number }) {
  const photo = entry.photos[index]
  return (
    <img
      className={['photo', className].filter(Boolean).join(' ')}
      src={photo.image.src}
      srcSet={photo.image.srcSet}
      sizes={sizes}
      alt=""
      width={photo.image.width}
      height={photo.image.height}
      loading="lazy"
      decoding="async"
      draggable={false}
      style={{ objectPosition: photo.focus }}
    />
  )
}


function Shell({ children }: { children: ReactNode }) {
  return (
    <section className="section percurso" id="percurso" aria-labelledby="works-title">
      <LazyMotion features={loadFeatures} strict>
        {children}
      </LazyMotion>
    </section>
  )
}

function Imprime({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' })
  return (
    <div ref={ref} className={[className, inView ? 'is-impresso' : ''].filter(Boolean).join(' ')} style={{ '--d': `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  )
}

/* botão das fotos: "Ver todas as fotos (n)" quando há mais de uma, "Ampliar foto" quando é só uma */
function BotaoFotos({ entry, onOpen }: { entry: Entry; onOpen: (trigger: HTMLElement) => void }) {
  const n = entry.photos.length
  return (
    <button type="button" className="diario-botao" aria-haspopup="dialog" onClick={e => onOpen(e.currentTarget)}>
      {n > 1 ? `Ver todas as fotos (${n})` : 'Ampliar foto'}
      <svg viewBox="0 0 22 12" width="20" height="11" fill="none" aria-hidden="true">
        <path d="M1 6h20m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

/* a foto inteira, no formato dela (sem recorte), com a retícula de jornal que some ao imprimir */
function FotoJornal({ entry, sizes, onOpen }: { entry: Entry; sizes: string; onOpen: (trigger: HTMLElement) => void }) {
  const photo = entry.photos[0]
  return (
    <button
      type="button"
      className="diario-foto"
      style={{ aspectRatio: `${photo.image.width} / ${photo.image.height}` }}
      aria-haspopup="dialog"
      aria-label={`Ampliar fotos: ${entry.title}`}
      onClick={e => onOpen(e.currentTarget)}
    >
      <Foto entry={entry} sizes={sizes} />
      <span className="diario-reticula" aria-hidden="true" />
    </button>
  )
}

/* texto da nota: os longos mostram o começo e abrem com "Ler mais" (para as atividades que ainda vão entrar) */
const LIMITE_TEXTO = 320

function TextoNota({ entry }: { entry: Entry }) {
  const [aberto, setAberto] = useState(false)
  const longo = entry.description.length > LIMITE_TEXTO
  const id = `diario-texto-${entry.id}`
  return (
    <>
      <p id={id} className={longo && !aberto ? 'diario-texto is-recolhido' : 'diario-texto'}>
        {entry.description}
      </p>
      {longo && (
        <button type="button" className="diario-ler" aria-expanded={aberto} aria-controls={id} onClick={() => setAberto(v => !v)}>
          {aberto ? 'Ler menos' : 'Ler mais'}
        </button>
      )}
    </>
  )
}

/* a reportagem: a atividade com muitas fotos ocupa a largura toda, com o texto ao lado de um mosaico */
const FOTOS_REPORTAGEM = 4

function Reportagem({ entry, onOpen }: { entry: Entry; onOpen: (trigger: HTMLElement, index: number) => void }) {
  const vistas = entry.photos.slice(0, 3)
  const resto = entry.photos.length - vistas.length
  return (
    <Imprime className="diario-reportagem" delay={60}>
      <article aria-labelledby={`diario-${entry.id}`}>
        <div className="diario-reportagem-texto">
          <p className="diario-chapeu">{entry.type}</p>
          <h4 className="diario-h diario-h-reportagem" id={`diario-${entry.id}`}>
            {entry.title}
          </h4>
          <p className="diario-linha-fina">{entryMeta(entry)}</p>
          <p className="diario-texto">{entry.description}</p>
          <BotaoFotos entry={entry} onOpen={t => onOpen(t, 0)} />
        </div>
        <ul className="diario-mosaico">
          {vistas.map((photo, i) => (
            <li key={photo.image.src} className={i === 0 ? 'diario-mosaico-maior' : undefined} style={{ '--d': `${[120, 210, 270][i]}ms` } as CSSProperties}>
              <button
                type="button"
                className="diario-foto"
                aria-haspopup="dialog"
                aria-label={`Ampliar foto ${i + 1} de ${entry.photos.length}: ${entry.title}`}
                onClick={e => onOpen(e.currentTarget, i)}
              >
                <img
                  className="photo"
                  src={photo.image.src}
                  srcSet={photo.image.srcSet}
                  sizes={i === 0 ? '(min-width: 900px) 34vw, 62vw' : '(min-width: 900px) 17vw, 31vw'}
                  alt=""
                  width={photo.image.width}
                  height={photo.image.height}
                  loading="lazy"
                  decoding="async"
                  style={{ objectPosition: photo.focus }}
                />
                <span className="diario-reticula" aria-hidden="true" />
                {i === vistas.length - 1 && resto > 0 && (
                  <span className="diario-mosaico-mais" aria-hidden="true">
                    +{resto}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </article>
    </Imprime>
  )
}

/* o número rola de 0 até o valor quando o grifo passa por ele */
function Contador({ to, start, delay }: { to: number; start: boolean; delay: number }) {
  const reduce = Boolean(useReducedMotion())
  const value = useMotionValue(reduce ? to : 0)
  const shown = useTransform(value, v => String(Math.round(v)))
  useEffect(() => {
    if (!start || reduce) return
    const controls = animate(value, to, { duration: 0.9, delay, ease: EASE_OUT })
    return () => controls.stop()
  }, [start, reduce, to, delay, value])
  return (
    <m.span className="diario-num" aria-hidden="true">
      {shown}
    </m.span>
  )
}

function Apoio({ nTrab, nAtiv }: { nTrab: number; nAtiv: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' })
  const trab = nTrab === 1 ? 'trabalho acadêmico' : 'trabalhos acadêmicos'
  const ativ = nAtiv === 1 ? 'atividade extracurricular' : 'atividades extracurriculares'
  return (
    <div ref={ref} className={inView ? 'diario-apoio-bloco is-on' : 'diario-apoio-bloco'}>
      {/* o texto lido pelo leitor de tela fica inteiro; os números animados são só visuais */}
      <p className="diario-apoio" aria-label={`${nTrab} ${trab} e ${nAtiv} ${ativ}`}>
        <mark className="diario-grifo" style={{ '--g': 0 } as CSSProperties}>
          <span className="diario-nw">
            <Contador to={nTrab} start={inView} delay={0.45} />{'\u00a0'}
            {trab.split(' ')[0]}
          </span>{' '}
          {trab.split(' ').slice(1).join(' ')}
        </mark>{' '}
        e{' '}
        <mark className="diario-grifo" style={{ '--g': 1 } as CSSProperties}>
          <span className="diario-nw">
            <Contador to={nAtiv} start={inView} delay={0.95} />{'\u00a0'}
            {ativ.split(' ')[0]}
          </span>{' '}
          {ativ.split(' ').slice(1).join(' ')}
        </mark>
      </p>
      <p className="diario-local">
        <span className="diario-nw">{profile.city}</span> · <span className="diario-nw">{span}</span>
      </p>
    </div>
  )
}

export function Works() {
  const open = useOpenPhotos()
  const lead = entries.filter(e => e.category === 'trabalho').sort(byTime)[0]
  const notes = entries.filter(e => e !== lead).sort(byTime)
  const nTrab = entries.filter(e => e.category === 'trabalho').length
  const nAtiv = entries.filter(e => e.category === 'atividade').length

  return (
    <Shell>
      <div className="wrap">
        {/* a abertura: só o título e a linha de apoio com o grifo (sem quadro nem fios) */}
        <Imprime className="diario-cabeca">
          {/* o título numa linha só, de ponta a ponta, como o nome de um jornal */}
          <h2 className="diario-titulo" id="works-title">
            <span className="diario-tl">
              <span>{TITLE}</span>
            </span>
          </h2>
          <Apoio nTrab={nTrab} nAtiv={nAtiv} />
        </Imprime>

        {/* a manchete: a foto inteira ao lado do texto, numa coluna só */}
        {lead && (
          <Imprime className="diario-manchete" delay={120}>
            <article aria-labelledby={`diario-${lead.id}`}>
              <div className="diario-manchete-foto">
                <FotoJornal entry={lead} sizes="(min-width: 900px) 38vw, 90vw" onOpen={t => open(lead, t)} />
              </div>
              <div className="diario-manchete-texto">
                <p className="diario-chapeu">{lead.type}</p>
                <h3 className="diario-h" id={`diario-${lead.id}`}>
                  {lead.title}
                </h3>
                <p className="diario-linha-fina">{entryMeta(lead)}</p>
                <p className="diario-texto diario-texto-lead">{lead.description}</p>
                <BotaoFotos entry={lead} onOpen={t => open(lead, t)} />
              </div>
            </article>
          </Imprime>
        )}

        {/* as outras notícias, por tipo: uma faixa de seção e as notas em colunas (crescem em linhas) */}
        {(Object.keys(groupLabels) as Category[]).map(cat => {
          const all = notes.filter(entry => entry.category === cat)
          if (!all.length) return null
          // a atividade com mais fotos (4 ou mais) vira a reportagem do fim do grupo
          const destaque = all.filter(e => e.photos.length >= FOTOS_REPORTAGEM).sort((a, b) => b.photos.length - a.photos.length)[0]
          const group = all.filter(e => e !== destaque)
          return (
            <div key={cat} className="diario-grupo">
              <Imprime className="diario-secao" delay={80}>
                <h3 className="diario-secao-titulo">{groupLabels[cat]}</h3>
              </Imprime>
              <ol className="diario-notas">
                {group.map((entry, i) => (
                  <li key={entry.id}>
                    <Imprime className="diario-nota" delay={[0, 90, 150, 190][i % 4]}>
                      <article aria-labelledby={`diario-${entry.id}`}>
                        <FotoJornal entry={entry} sizes="(min-width: 900px) 26vw, 90vw" onOpen={t => open(entry, t)} />
                        <p className="diario-chapeu">{entry.type}</p>
                        <h4 className="diario-h diario-h-nota" id={`diario-${entry.id}`}>
                          {entry.title}
                        </h4>
                        <p className="diario-linha-fina">{entryMeta(entry)}</p>
                        <TextoNota entry={entry} />
                        <BotaoFotos entry={entry} onOpen={t => open(entry, t)} />
                      </article>
                    </Imprime>
                  </li>
                ))}
              </ol>
              {destaque && <Reportagem entry={destaque} onOpen={(t, i) => open(destaque, t, i)} />}
            </div>
          )
        })}
      </div>
    </Shell>
  )
}

