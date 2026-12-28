import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { LazyMotion, m, useInView, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { lifeCaption, lifePhotos } from '../data/academicLife'
import { useViewer } from './viewerContext'
import './life.css'
import { loadFeatures } from '../lib/motion'

/*
  04 Vida acadêmica — "a panorâmica". As quatro fotos são um carrossel contínuo do Instagram
  (uma panorâmica cortada em quatro): aqui voltam a ficar emendadas, sem espaço. No computador
  a seção trava e a rolagem leva a imagem para o lado; no celular ela corre com o dedo.
*/


function useMedia(query: string) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const list = window.matchMedia(query)
    const update = () => setMatches(list.matches)
    update()
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [query])
  return matches
}

/* a seção só trava a rolagem no computador, e nunca com movimento reduzido */
function usePinned() {
  const reduce = Boolean(useReducedMotion())
  const wide = useMedia('(min-width: 900px) and (min-height: 620px)')
  return wide && !reduce
}

/* quanto a faixa precisa andar: a largura dela menos a largura da janela que a mostra */
function useTravel(track: React.RefObject<HTMLElement | null>, frame: React.RefObject<HTMLElement | null>, active: boolean) {
  const [travel, setTravel] = useState(0)
  useLayoutEffect(() => {
    const t = track.current
    const f = frame.current
    if (!active || !t || !f) return
    const measure = () => setTravel(Math.max(0, t.scrollWidth - f.clientWidth))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(t)
    observer.observe(f)
    return () => observer.disconnect()
  }, [track, frame, active])
  return travel
}

function useOpenPart() {
  const viewer = useViewer()
  return (index: number, trigger: HTMLElement) =>
    viewer.open({ photos: lifePhotos, index, label: 'Galeria da vida acadêmica', trigger })
}

/* as quatro partes lado a lado, sem espaço: juntas formam a imagem que ela montou */
function Panoramica({ sizes, className, listRef }: { sizes: string; className?: string; listRef?: React.Ref<HTMLUListElement> }) {
  const open = useOpenPart()
  return (
    <ul ref={listRef} className={['vida-pano', className].filter(Boolean).join(' ')}>
      {lifePhotos.map((photo, index) => (
        <li key={photo.image.src || photo.alt}>
          <button
            type="button"
            className="vida-parte"
            aria-haspopup="dialog"
            aria-label={`Ampliar parte ${index + 1} de ${lifePhotos.length}: ${photo.alt}`}
            onClick={e => open(index, e.currentTarget)}
          >
            <img
              src={photo.image.src}
              srcSet={photo.image.srcSet}
              sizes={sizes}
              alt=""
              width={photo.image.width}
              height={photo.image.height}
              loading="lazy"
              decoding="async"
              draggable={false}
            />
          </button>
        </li>
      ))}
    </ul>
  )
}

function Secao({ pinned, height, children, sectionRef }: { pinned: boolean; height?: string; children: ReactNode; sectionRef?: React.RefObject<HTMLElement | null> }) {
  return (
    <section
      ref={sectionRef}
      className={`section life vida${pinned ? ' is-pinned' : ''}`}
      id="vida"
      aria-labelledby="life-title"
      style={height ? { height } : undefined}
    >
      <LazyMotion features={loadFeatures} strict>
        {children}
      </LazyMotion>
    </section>
  )
}

/*
  Onde a seção não fica presa (celular, movimento reduzido): a panorâmica corre com o dedo.
  Para mostrar que dá para arrastar: uma barrinha com quanto já foi visto e um aviso que some no primeiro arrasto.
*/
function DicaArrastar({ listRef }: { listRef: React.RefObject<HTMLUListElement | null> }) {
  const fillRef = useRef<HTMLSpanElement>(null)
  const [arrastou, setArrastou] = useState(false)
  useEffect(() => {
    const list = listRef.current
    const fill = fillRef.current
    if (!list || !fill) return
    let frame = 0
    const update = () => {
      frame = 0
      const max = list.scrollWidth - list.clientWidth
      fill.style.transform = `scaleX(${max > 0 ? Math.min(1, list.scrollLeft / max) : 1})`
      if (list.scrollLeft > 8) setArrastou(true)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    list.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      list.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(frame)
    }
  }, [listRef])
  return (
    <div className={arrastou ? 'vida-dica is-arrastou' : 'vida-dica'} aria-hidden="true">
      <span className="vida-dica-texto">
        Arraste para o lado
        <svg viewBox="0 0 22 12" width="20" height="11" fill="none">
          <path d="M1 6h20m0 0-5-5m5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="vida-dica-barra">
        <span ref={fillRef} />
      </span>
    </div>
  )
}

export function AcademicLife() {
  const pinned = usePinned()
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const travel = useTravel(trackRef, stageRef, pinned)
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const raw = useTransform(scrollYProgress, [0, 1], [0, -travel])
  const x = useSpring(raw, { stiffness: 260, damping: 42, mass: 0.5 })
  const inView = useInView(stageRef, { once: true, margin: '0px 0px -15% 0px' })
  // a "espiada": quando a panorâmica aparece de verdade na tela, ela anda um pouco e volta (uma vez só)
  const panoRef = useRef<HTMLUListElement>(null)
  const espiar = useInView(panoRef, { once: true, amount: 0.6 })

  return (
    <Secao pinned={pinned} sectionRef={sectionRef} height={pinned ? `calc(100svh + ${travel}px)` : undefined}>
      <div ref={stageRef} className={inView ? 'vida-palco is-on' : 'vida-palco'}>
        <m.div ref={trackRef} className="vida-trilho" style={pinned ? { x } : undefined}>
          <div className="vida-abertura">
            <h2 className="vida-titulo" id="life-title">
              <span>Vida</span> <span>acadêmica</span>
            </h2>
            <p className="vida-legenda">{lifeCaption}</p>
          </div>
          <Panoramica className={!pinned && espiar ? 'vida-pano-a is-espiar' : 'vida-pano-a'} sizes="(min-width: 900px) 46vh, 82vw" listRef={panoRef} />
          {!pinned && <DicaArrastar listRef={panoRef} />}
        </m.div>
        {pinned && (
          <div className="vida-progresso" aria-hidden="true">
            <m.span style={{ scaleX: scrollYProgress }} />
          </div>
        )}
      </div>
    </Secao>
  )
}
