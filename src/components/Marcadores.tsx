import { useRef, type CSSProperties } from 'react'
import {
  LazyMotion,
  m,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
  type Transition,
  type Variants,
} from 'motion/react'
import { profile } from '../data/profile'
import './marcadores.css'
import { EASE_OUT, loadFeatures } from '../lib/motion'

/*
  Áreas de interesse como os marcadores de página de um Vade Mecum.
  Abas gráficas sobrepostas em cinco tons de bordô, saindo da borda direita da página.
  Coreografia: o título entra primeiro (lead), as abas chegam em onda (intervalos que encurtam);
  ao rolar, a pilha se abre levemente como um leque e assenta; no mouse, a aba é "puxada" da pilha.
*/


const SHADES = ['#a82b40', '#951c35', '#80142c', '#6e1423', '#571019'] // osso: 5,9 a 12,2:1
const DELAYS = [0, 0.07, 0.13, 0.18, 0.22] // onda, não metrônomo
const TAB_SPRING: Transition = { type: 'spring', duration: 0.7, bounce: 0.12 }
const HOVER_SPRING: Transition = { type: 'spring', stiffness: 420, damping: 34 }

function splitArea(area: string): [string | null, string] {
  const match = area.match(/^(Direito)\s+(.*)$/)
  return match ? [match[1], match[2]] : [null, area]
}

type TabProps = { area: string; index: number; progress: MotionValue<number>; reduce: boolean }

function Tab({ area, index, progress, reduce }: TabProps) {
  const [prefix, name] = splitArea(area)
  // a pilha "abre" enquanto entra na tela, assenta no meio e se recolhe um pouco ao sair
  const x = useTransform(progress, [0, 0.42, 1], reduce ? [0, 0, 0] : [48 + index * 26, 0, -(index * 8)])

  const variants: Variants = {
    hidden: reduce ? { opacity: 0 } : { opacity: 0, x: 140 },
    shown: {
      opacity: 1,
      x: 0,
      transition: reduce ? { duration: 0.2 } : { ...TAB_SPRING, delay: 0.24 + DELAYS[index] },
    },
  }

  return (
    <m.li
      className="marcador"
      style={{ '--shade': SHADES[index % SHADES.length], '--i': index, zIndex: index + 1 } as CSSProperties}
      variants={variants}
    >
      <m.div className="marcador-trilho" style={{ x }}>
        <m.div
          className="marcador-aba"
          whileHover={reduce ? undefined : { x: -10 }}
          transition={HOVER_SPRING}
        >
          <span className="marcador-ponta" aria-hidden="true" />
          {prefix && <span className="marcador-pre">{prefix}</span>}
          {prefix ? ' ' : null}
          <span className="marcador-nome">{name}</span>
        </m.div>
      </m.div>
    </m.li>
  )
}

export function Marcadores() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = Boolean(useReducedMotion())
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })

  const line = (delay: number): Variants => ({
    hidden: reduce ? { opacity: 0 } : { y: '105%' },
    shown: {
      opacity: 1,
      y: '0%',
      transition: reduce ? { duration: 0.2 } : { duration: 0.72, ease: EASE_OUT, delay },
    },
  })

  return (
    <LazyMotion features={loadFeatures} strict>
      <m.div
        ref={ref}
        className="marcadores"
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, amount: 0.2 }}
      >
        <h3 className="marcadores-titulo">
          <span className="mt-line">
            <m.span className="mt-inner" variants={line(0)}>
              Áreas de interesse
            </m.span>
          </span>
        </h3>

        <ul className="marcadores-pilha">
          {profile.areas.map((area, index) => (
            <Tab key={area} area={area} index={index} progress={scrollYProgress} reduce={reduce} />
          ))}
        </ul>
      </m.div>
    </LazyMotion>
  )
}
